<?php
/**
 * The review request and email opt-in notice.
 *
 * @link       https://elicus.com
 * @since      1.1.0
 *
 * @package    WPMozo_Product_Carousel_For_Woocommerce
 * @subpackage WPMozo_Product_Carousel_For_Woocommerce/includes
 */

// If this file is called directly, abort.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Shows one dismissible notice on the Plugins screen, 7 days after activation,
 * asking for a review on WordPress.org and offering an email opt-in.
 *
 * Nothing is sent to wpmozo.com until the admin clicks "Send me tips".
 *
 * @since      1.1.0
 * @package    WPMozo_Product_Carousel_For_Woocommerce
 * @subpackage WPMozo_Product_Carousel_For_Woocommerce/includes
 * @author     Elicus <hello@elicus.com>
 */
class WPMozo_Product_Carousel_Notice {

	const ACTIVATED_OPTION = 'wpmozo_product_carousel_activated';
	const STATE_OPTION     = 'wpmozo_product_carousel_notice';
	const NONCE_ACTION     = 'wpmozo_product_carousel_notice';

	const SHOW_AFTER  = 7 * DAY_IN_SECONDS;
	const SNOOZE_TIME = 30 * DAY_IN_SECONDS;

	const REVIEW_URL    = 'https://wordpress.org/support/plugin/wpmozo-product-carousel-for-woocommerce/reviews/#new-post';
	const SUBSCRIBE_URL = 'https://wpmozo.com/wp-json/wpmozo/v1/subscribe';

	/**
	 * Saved notice state, merged over the defaults.
	 *
	 * review:        '' until answered, 'snoozed' after the first "Maybe later",
	 *                'dismissed' once it should never come back.
	 * snoozed_until: Unix time the "Maybe later" snooze ends.
	 * subscribed:    true once wpmozo.com confirmed the email sign-up.
	 *
	 * @since 1.1.0
	 * @return array
	 */
	private function get_state() {
		$defaults = array(
			'review'        => '',
			'snoozed_until' => 0,
			'subscribed'    => false,
		);

		$state = get_option( self::STATE_OPTION, array() );

		return wp_parse_args( is_array( $state ) ? $state : array(), $defaults );
	}

	/**
	 * Save the notice state.
	 *
	 * @since 1.1.0
	 * @param array $state The notice state.
	 */
	private function save_state( $state ) {
		update_option( self::STATE_OPTION, $state, false );
	}

	/**
	 * Whether the notice should be shown on the current screen.
	 *
	 * @since 1.1.0
	 * @return bool
	 */
	private function should_show() {

		if ( ! current_user_can( 'manage_options' ) ) {
			return false;
		}

		// The plugin has no admin pages of its own, so the Plugins screen is the only place it shows.
		$screen = get_current_screen();
		if ( ! $screen || 'plugins' !== $screen->id ) {
			return false;
		}

		// Not set in an activation hook: those don't run on updates, so sites updating
		// from 1.0.0 would never get a start date. The redirect after
		// activating lands on this screen, so new installs are covered too.
		$activated = (int) get_option( self::ACTIVATED_OPTION, 0 );
		if ( ! $activated ) {
			add_option( self::ACTIVATED_OPTION, time() );
			return false;
		}

		if ( time() < $activated + self::SHOW_AFTER ) {
			return false;
		}

		$state = $this->get_state();

		if ( 'dismissed' === $state['review'] ) {
			return false;
		}

		if ( 'snoozed' === $state['review'] && time() < (int) $state['snoozed_until'] ) {
			return false;
		}

		return true;
	}

	/**
	 * Print the notice.
	 *
	 * @since 1.1.0
	 */
	public function wpmozo_render_notice() {

		if ( ! $this->should_show() ) {
			return;
		}

		$state = $this->get_state();

		wp_enqueue_script(
			'wpmozo-product-carousel-notice',
			WPMOZO_PRODUCT_CAROUSEL_ASSE_DIR_URL . 'admin/notice.js',
			array(),
			WPMOZO_PRODUCT_CAROUSEL_VERSION,
			true
		);
		wp_localize_script(
			'wpmozo-product-carousel-notice',
			'wpmozoProductCarouselNotice',
			array(
				'nonce'  => wp_create_nonce( self::NONCE_ACTION ),
				'done'   => __( 'Done. Check your inbox.', 'wpmozo-product-carousel-for-woocommerce' ),
				'failed' => __( 'That didn\'t work. Please try again in a moment.', 'wpmozo-product-carousel-for-woocommerce' ),
			)
		);

		?>
		<div class="notice notice-info is-dismissible wpmozo-product-carousel-notice">
			<p><?php esc_html_e( 'Enjoying WPMozo Product Carousel for WooCommerce? A review on WordPress.org helps us a lot.', 'wpmozo-product-carousel-for-woocommerce' ); ?></p>
			<p>
				<a href="<?php echo esc_url( self::REVIEW_URL ); ?>" class="button button-primary" target="_blank" rel="noopener noreferrer" style="margin-right: 8px;"><?php esc_html_e( 'Leave a review', 'wpmozo-product-carousel-for-woocommerce' ); ?></a>
				<button type="button" class="button-link" data-choice="later"><?php esc_html_e( 'Maybe later', 'wpmozo-product-carousel-for-woocommerce' ); ?></button>
				<?php // nowrap keeps each "|" on the same line as the link after it when the row wraps. ?>
				<span style="white-space: nowrap;">
					<span aria-hidden="true" style="color: #a7aaad; margin: 0 4px;">|</span>
					<button type="button" class="button-link" data-choice="done"><?php esc_html_e( 'I already did', 'wpmozo-product-carousel-for-woocommerce' ); ?></button>
				</span>
				<span style="white-space: nowrap;">
					<span aria-hidden="true" style="color: #a7aaad; margin: 0 4px;">|</span>
					<button type="button" class="button-link" data-choice="never"><?php esc_html_e( 'Don\'t ask again', 'wpmozo-product-carousel-for-woocommerce' ); ?></button>
				</span>
			</p>
			<?php if ( ! $state['subscribed'] ) : ?>
				<form class="wpmozo-product-carousel-notice-email" style="margin-top: 8px; border-top: 1px solid #dcdcde;">
					<p><label for="wpmozo-product-carousel-notice-email"><?php esc_html_e( 'Want setup tips and release news for WPMozo Product Carousel for WooCommerce by email?', 'wpmozo-product-carousel-for-woocommerce' ); ?></label></p>
					<p>
						<input type="email" id="wpmozo-product-carousel-notice-email" name="email" class="regular-text" value="<?php echo esc_attr( get_option( 'admin_email' ) ); ?>" required>
						<button type="submit" class="button" style="margin-right: 8px;"><?php esc_html_e( 'Send me tips', 'wpmozo-product-carousel-for-woocommerce' ); ?></button>
						<span class="description"><?php esc_html_e( 'One or two emails a month. Unsubscribe any time.', 'wpmozo-product-carousel-for-woocommerce' ); ?></span>
					</p>
				</form>
			<?php endif; ?>
		</div>
		<?php
	}

	/**
	 * Save the answer to the review request.
	 *
	 * "Maybe later" snoozes the whole notice for 30 days, once. The second time it
	 * comes back, any answer hides it for good, and so does the close button.
	 *
	 * @since 1.1.0
	 */
	public function wpmozo_ajax_review() {

		check_ajax_referer( self::NONCE_ACTION, 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		$choice = isset( $_POST['choice'] ) ? sanitize_key( wp_unslash( $_POST['choice'] ) ) : '';
		if ( ! in_array( $choice, array( 'later', 'done', 'never' ), true ) ) {
			wp_send_json_error( null, 400 );
		}

		$state = $this->get_state();

		if ( 'later' === $choice && '' === $state['review'] ) {
			$state['review']        = 'snoozed';
			$state['snoozed_until'] = time() + self::SNOOZE_TIME;
		} else {
			$state['review'] = 'dismissed';
		}

		$this->save_state( $state );

		wp_send_json_success();
	}

	/**
	 * Sign the admin up for email tips on wpmozo.com.
	 *
	 * @since 1.1.0
	 */
	public function wpmozo_ajax_subscribe() {

		check_ajax_referer( self::NONCE_ACTION, 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
		if ( ! is_email( $email ) ) {
			wp_send_json_error( null, 400 );
		}

		$response = wp_remote_post(
			self::SUBSCRIBE_URL,
			array(
				'timeout' => 15,
				'headers' => array( 'Content-Type' => 'application/json' ),
				'body'    => wp_json_encode(
					array(
						'email'          => $email,
						'plugin'         => 'wpmozo-product-carousel-for-woocommerce',
						'plugin_version' => WPMOZO_PRODUCT_CAROUSEL_VERSION,
						'site'           => home_url(),
					)
				),
			)
		);

		if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
			wp_send_json_error( null, 502 );
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );
		if ( ! is_array( $body ) || true !== ( $body['ok'] ?? null ) ) {
			wp_send_json_error( null, 502 );
		}

		$state               = $this->get_state();
		$state['subscribed'] = true;
		$this->save_state( $state );

		wp_send_json_success();
	}

	/**
	 * Add all hooks.
	 *
	 * @since 1.1.0
	 * @param array $loader The instance of loader class.
	 * @param array $instance The instance of this class.
	 */
	public function add_hooks( $loader, $instance ) {

		$loader->add_action( 'admin_notices', $instance, 'wpmozo_render_notice' );
		$loader->add_action( 'wp_ajax_wpmozo_product_carousel_review', $instance, 'wpmozo_ajax_review' );
		$loader->add_action( 'wp_ajax_wpmozo_product_carousel_subscribe', $instance, 'wpmozo_ajax_subscribe' );

	}

}
