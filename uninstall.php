<?php
/**
 * Remove the plugin's options when it is deleted.
 *
 * @link       https://elicus.com
 * @since      1.1.1
 *
 * @package    WPMozo_Product_Carousel_For_Woocommerce
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	die;
}

delete_option( 'wpmozo_product_carousel_activated' );
delete_option( 'wpmozo_product_carousel_notice' );
