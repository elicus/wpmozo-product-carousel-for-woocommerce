(function($) {

	"use strict";

	var ProductTypes = wpmozo_carousel_object.products_types;

	var swiper     = [],
		CarouAlign = '';

	$( '.wpmozo-product-carousel-wrap' ).each(
		function(){

			var $this = $( this ),
			atts      = $( this ).data( 'atts' ),
			StyleAtts = wpmozo_get_styleAtts( atts );

			if ( atts.hasOwnProperty( 'CAlign' ) ) {
				CarouAlign = atts.CAlign;
			}

			var options    = StyleAtts.CarouContStyle;
			let style      = convetInlineStyle( options, atts )
			$this.attr( 'style', style );
			let mobileSett  = StyleAtts.mobile;
			let tabletSett  = StyleAtts.tablet;
			let loopEnabled = !! atts.Loop,
				slidesCount = $this.find( '.swiper-wrapper > .swiper-slide' ).length,
				fade        = wpmozo_is_fade( atts );

			var sw_obj = {
				loop: loopEnabled,
				speed: parseInt( atts.Speed, 10 ) || 300,
				on: {
					breakpoint: function(swiper){
						wpmozo_sync_loop( swiper, loopEnabled, slidesCount );
					},
					beforeInit: function(swiper){

						let style = '',
						Nstyle    = '',
						Align     = atts.CAlign;
						style    += 'text-align: ' + Align + ' !important;';
						$this.find( 'ul.products li.product' ).attr( 'style', style );

						if ( 'left' === Align ) {
							Nstyle += 'margin-right: auto !important;';
							Nstyle += 'margin-left: 0px !important;';
						} else if ( 'right' === Align ) {
							Nstyle += 'margin-right: 0px !important;';
							Nstyle += 'margin-left: auto !important;';
						} else if ( 'center' === Align ) {
							Nstyle += 'margin-right: auto !important;';
							Nstyle += 'margin-left: auto !important;';
						}
						let NNstyle       = Nstyle += 'text-align: ' + Align + ' !important;';
						let liChilds      = $this.find( 'ul.products li.product' ).children();
						let proLinkChilds = $this.find( 'ul.products li.product a.woocommerce-LoopProduct-link' ).children();
						liChilds.each(
							function(key, value) {
								jQuery( this ).attr( 'style', NNstyle );
							}
						);
						proLinkChilds.each(
							function(key, value) {
								jQuery( this ).attr( 'style', Nstyle );
							}
						);

						let add_to_cart_selector = '.add_to_cart_button';
						if ( ProductTypes.length ) {
							jQuery.each(
								ProductTypes,
								function(key, type){
									add_to_cart_selector += ', .button.product_type_' + type;
								}
							);
						}

						let main = Object.assign( {}, StyleAtts.CarouNavigationStyle, StyleAtts.CarouNavigationLeft, StyleAtts.CarouNavigationRight ),
						left     = Object.assign( {}, StyleAtts.CarouNavigationStyle, StyleAtts.CarouNavigationLeft ),
						right    = Object.assign( {}, StyleAtts.CarouNavigationStyle, StyleAtts.CarouNavigationRight );

						let wraper = jQuery( $this );
						let styles = [
						{attKey: 'TitleStyle', selector: '.woocommerce-loop-product__title'},
						{attKey: 'PriceStyle', selector: '.price, .price > ins'},
						{attKey: 'AddToCartStyle', selector: add_to_cart_selector},
						{attKey: 'QuickViewStyle', selector: '.wpmozo-quick-view-button'},
						{attKey: 'SaleLabelStyle', selector: '.onsale',hasAlign: false},
						{attKey: 'StockLabelStyle', selector: '.stock.out-of-stock'},
						{attKey: 'CarouNavigation', selector: '.swiper-navigation', values: main,hasAlign: false},
						{attKey: 'CarouNavigationLeft', selector: '.swiper-button-prev', values: left,hasAlign: false},
						{attKey: 'CarouNavigationRight', selector: '.swiper-button-next', values: right,hasAlign: false},
						];

						styles.map(
							function(item) { appendInlineStyle( item, wraper, false, StyleAtts ); }
						);

					},
					afterInit: function(swiper){

						let wraper = jQuery( $this ),
                        PaginationSelector = ( 'fraction' === atts.PaginationType ) ? '.swiper-pagination' : '.swiper-pagination span';

	                    let styles = [
	                        {hasAlign: false,selector: PaginationSelector, values: StyleAtts.CarouPagination},
	                    ];

	                    if ( 'bullets' === atts.PaginationType ) {
	                        styles.push( {
	                            selector: '.swiper-pagination span.swiper-pagination-bullet-active',
	                            values: {
	                                background: atts.CarouPaginationActiveBackground
	                            }
	                        } )
	                        styles.push( {
	                            selector: '.swiper-pagination span:not(span.swiper-pagination-bullet-active)',
	                            values: {
	                                background: atts.CarouPaginationInactiveBackground
	                            }
	                        } )
	                    }

	                    if ( 'progressbar' === atts.PaginationType ) {
	                        let barAtts = { background: atts.CarouPaginationActiveBackground},
	                            barBackAtts = { background: atts.CarouPaginationInactiveBackground},
	                            progAtts = {
	                                width: StyleAtts.CarouPagination.width,
	                                height: StyleAtts.CarouPagination.height,
	                            };
	                        styles = [
	                            {hasAlign: false,selector: '.swiper-pagination-progressbar-fill', values: barAtts},
	                            {hasAlign: false,selector: '.swiper-pagination-progressbar', values: barBackAtts},
	                            {hasAlign: false,selector: '.swiper-pagination', values: progAtts},
	                        ];
	                    }

	                    styles.map(
	                        function(item) { appendInlineStyle(item, wraper, item.values, atts); }
	                    );

						$this.find( '.wpmozo-loader' ).remove();
						$this.removeClass( 'loading' );

					},
					slideChange: function(swiper){

	                    let wraper = jQuery( $this ),
	                    styles = [];

	                    if ( 'bullets' === atts.PaginationType ) {
	                        styles.push( {
	                            selector: '.swiper-pagination span.swiper-pagination-bullet-active',
	                            values: {
	                                background: atts.CarouPaginationActiveBackground
	                            }
	                        } )
	                        styles.push( {
	                            selector: '.swiper-pagination span:not(span.swiper-pagination-bullet-active)',
	                            values: {
	                                background: atts.CarouPaginationInactiveBackground
	                            }
	                        } )
	                    }

	                    if ( 'progressbar' === atts.PaginationType ) {
	                        let barAtts = { background: atts.CarouPaginationActiveBackground},
	                            barBackAtts = { background: atts.CarouPaginationInactiveBackground},
	                            progAtts = {
	                                width: StyleAtts.CarouPagination.width,
	                                height: StyleAtts.CarouPagination.height,
	                            };
	                        styles = [
	                            {hasAlign: false,selector: '.swiper-pagination-progressbar-fill', values: barAtts},
	                            {hasAlign: false,selector: '.swiper-pagination-progressbar', values: barBackAtts},
	                            {hasAlign: false,selector: '.swiper-pagination', values: progAtts},
	                        ];
	                    }

	                    styles.map(
	                        function(item) { appendInlineStyle(item, wraper, item.values, atts); }
	                    );

	                }
				},
				breakpoints: {
					0: wpmozo_breakpoint_params( fade ? 1 : mobileSett.Columns, mobileSett.SpaceBetween, mobileSett.SlidesToScroll ),
					480: wpmozo_breakpoint_params( fade ? 1 : tabletSett.Columns, tabletSett.SpaceBetween, tabletSett.SlidesToScroll ),
					1025: wpmozo_breakpoint_params( atts.Columns, atts.SpaceBetween, atts.SlidesToScroll ),
				},
			}

			if ( fade ) {
				sw_obj.effect     = 'fade';
				sw_obj.fadeEffect = { crossFade: true };
			}

			// No autoplay for people who have asked their system for reduced motion.
			let autoplay = atts.AutoPlay && ! wpmozo_prefers_reduced_motion();

			if ( autoplay ) {
				sw_obj.autoplay = {
					delay: atts.Delay,
					pauseOnMouseEnter: !! atts.PauseOnHover,
				};
			}

			if ( wpmozo_carousel_object.a11y ) {
				sw_obj.a11y = wpmozo_carousel_object.a11y;
			}

			if ( atts.ShowPagination ) {
				sw_obj.pagination = {
					el: '.swiper-pagination',
					type: atts.PaginationType,
					clickable: true,
				};
			}

			if ( atts.ShowNavigation ) {
				sw_obj.navigation = {
					nextEl: ".swiper-button-next",
					prevEl: ".swiper-button-prev",
				};
			}

			let _swiper = new Swiper( this, sw_obj );
			swiper.push( _swiper );

			// Swiper's own keyboard module listens on the whole page and would move every
			// carousel in view at once, so arrow keys only act while focus is inside this one.
			this.addEventListener(
				'keydown',
				function( e ) {
					if ( 'ArrowLeft' === e.key ) {
						_swiper.slidePrev();
						e.preventDefault();
					} else if ( 'ArrowRight' === e.key ) {
						_swiper.slideNext();
						e.preventDefault();
					}
				}
			);

			// Hold still while a keyboard user is on a product, so it doesn't slide away from them.
			// stop()/start() rather than pause(): Swiper 9 resumes a pause on its own at the next
			// transition end or visibility change.
			if ( autoplay ) {
				let heldForFocus = false;

				this.addEventListener(
					'focusin',
					function() {
						if ( _swiper.autoplay.running ) {
							_swiper.autoplay.stop();
							heldForFocus = true;
						}
					}
				);
				this.addEventListener(
					'focusout',
					function( e ) {
						if ( heldForFocus && ! this.contains( e.relatedTarget ) ) {
							heldForFocus = false;
							_swiper.autoplay.start();
						}
					}
				);
				// Arrows, bullets or arrow keys used meanwhile: leave autoplay stopped, as Swiper
				// does for any interaction (disableOnInteraction).
				_swiper.on(
					'beforeTransitionStart',
					function( s, speed, internal ) {
						if ( ! internal ) {
							heldForFocus = false;
						}
					}
				);
			}

		}
	);

	$( '.wpmozo-quick-view-button' ).on(
		'click',
		function(e){

			e.preventDefault();
			var main  = $( this ).closest( '.wpmozo-product-carousel-wrap' ),
			atts      = main.data( 'atts' ),
			wraper    = 'body .mfp-content',
			StyleAtts = wpmozo_get_styleAtts( atts ),
			pro_id    = $( this ).data( 'pro-id' ),
			body      = jQuery( 'body' );

			$.magnificPopup.open(
				{
					items: {
						src: wpmozo_carousel_object.ajax_url,
					},
					type: 'ajax',
					mainClass: 'wpmozo-quick-view',
					preloader: true,
					tLoading: wpmozo_carousel_object.loading,
					ajax: {
						settings: {
							type: 'GET',
							data: {
								action: 'wpmozo_product_carousel_quick_view_content',
								_ajax_nonce: wpmozo_carousel_object.nonce,
								pro_id: pro_id
							}
						}
					},
					showCloseBtn: true,
					callbacks: {
						ajaxContentAdded: function () {
							if (typeof wc_add_to_cart_variation_params !== 'undefined') {
								var form_variation = jQuery( '.wpmozo-product-quick-view' ).find( '.variations_form' );
								form_variation.each(
									function () {
										jQuery( this ).wc_variation_form();
									}
								);
							}

							jQuery( '.woocommerce-product-gallery' ).each(
								function() {

									jQuery( this ).trigger( 'wc-product-gallery-before-init', [ this, wc_single_product_params ] );
									jQuery( this ).wc_product_gallery( wc_single_product_params );
									jQuery( this ).trigger( 'wc-product-gallery-after-init', [ this, wc_single_product_params ] );

								}
							);

							let $this                = jQuery( '.wpmozo-product-quick-view' );
							let add_to_cart_selector = '.add_to_cart_button, .single_add_to_cart_button';
							if ( ProductTypes.length ) {
								jQuery.each(
									ProductTypes,
									function(key, type){
										add_to_cart_selector += ', .button.product_type_' + type;
									}
								);
							}

							let styles = [];
							if ( atts.QuickViewPopupStyleSameAsCarousel ) {
								styles = [
								{attKey: 'TitleStyle', selector: '.product_title'},
								{attKey: 'PriceStyle', selector: '.price, .price > ins'},
								{attKey: 'AddToCartStyle', selector: add_to_cart_selector},
								{attKey: 'SaleLabelStyle', selector: '.onsale'},
								{attKey: 'StockLabelStyle', selector: '.stock.out-of-stock'},
								];
							} else {
								styles = [
								{attKey: 'QuickViewTitleStyle', selector: '.product_title'},
								{attKey: 'QuickViewPriceStyle', selector: '.price, .price > ins'},
								{attKey: 'QuickViewAddToCartStyle', selector: add_to_cart_selector},
								{attKey: 'QuickViewSaleLabelStyle', selector: '.onsale'},
								{attKey: 'QuickViewStockLabelStyle', selector: '.stock.out-of-stock'},
								];
							}

							var popup_styles = [
							{attKey: 'QuickViewPopupStyle', selector: '.wpmozo-product-quick-view'},
							{attKey: 'QuickViewCloseStyle', selector: '.mfp-close'},
							];

							popup_styles.map(
								function(item) {
									appendInlineStyle( item, wraper, false, StyleAtts );
								}
							);

							styles.map(
								function(item) { appendInlineStyle( item, wraper, false, StyleAtts ); }
							);
						}
					},
				}
			);

		}
	);

	function appendInlineStyle( item, wraper, values = false, atts = false ){

		let attKey     = ( values === false ) ? item.attKey : '',
		   selector    = item.selector,
		   _values     = ( values === false ) ? atts[attKey] : values,
		   __values    = ( item.hasOwnProperty( 'values' ) ) ? item.values : _values,
		   inlineStyle = convetInlineStyle( __values, atts ),
		   hasAlign    = item.hasOwnProperty( 'hasAlign' ) ? item.hasAlign : true,
		   defaultInlineStyle = jQuery(wraper).find(selector).attr('style');

		if ( hasAlign && '' !== CarouAlign && 'undefined' !== typeof CarouAlign && null !== CarouAlign ) {

			let { Nstyle, NNstyle } = getAlignStyle( CarouAlign ),
				parent              = jQuery( wraper ).find( selector ).parent();

			if ( parent.hasClass( 'product' ) ) {
				inlineStyle = inlineStyle += NNstyle;
			}
			if ( parent.hasClass( 'woocommerce-LoopProduct-link' ) ) {
				inlineStyle = inlineStyle += Nstyle;
			}
		}

		if ( '' !== defaultInlineStyle && 'undefined' !== typeof defaultInlineStyle ) {
            inlineStyle = defaultInlineStyle + inlineStyle;
        }

		jQuery( wraper ).find( selector ).attr( 'style', inlineStyle );

	}

	function wpmozo_get_styleAtts( attributes ){

		let StyleAtts   = {},
			stylesKeys  = [
				'CarouContStyle',
				'CarouPagination',
				'CarouNavigationStyle',
				'CarouNavigationLeft',
				'CarouNavigationRight',
				'TitleStyle',
				'PriceStyle',
				'SaleLabelStyle',
				'StockLabelStyle',
				'AddToCartStyle',
				'QuickViewStyle',
				'QuickViewPopupStyle',
				'QuickViewTitleStyle',
				'QuickViewPriceStyle',
				'QuickViewSaleLabelStyle',
				'QuickViewStockLabelStyle',
				'QuickViewAddToCartStyle',
				'QuickViewCloseStyle',
			],
			stylesTypes = {
				'FontSize' : '',
				'FontAppearance' : {'fontStyle' : '', 'fontWeight' : ''},
				'LetterSpacing' : '',
				'Decoration' : '',
				'LetterCase' : '',
				'LineHeight' : '',
				'text' : '',
				'background' : '',
				'borderRadius' : '',
				'border' : [],
				'padding' : '',
				'margin' : '',
				'position' : '',
				'width' : '',
				'height' : '',
		};

		for (var i = 0; i < stylesKeys.length; i++) {
			StyleAtts[ stylesKeys[i] ] = {};
			for (const styleType in stylesTypes) {

				if ( attributes.hasOwnProperty( stylesKeys[i] + styleType ) ) {
					StyleAtts[ stylesKeys[i] ][ styleType ] = attributes[ stylesKeys[i] + styleType ];
				}

			}
		}

		let responsiveKeys  = [
			'mobile',
			'tablet',
			],
			responsiveTypes = {
				'Columns': '',
				'SlidesToScroll': '',
				'SpaceBetween': '',
		};

		for (var i = 0; i < responsiveKeys.length; i++) {
			StyleAtts[ responsiveKeys[i] ] = {};
			for (const responsiveType in responsiveTypes) {

				if ( attributes.hasOwnProperty( responsiveKeys[i] + responsiveType ) ) {
					StyleAtts[ responsiveKeys[i] ][ responsiveType ] = attributes[ responsiveKeys[i] + responsiveType ];
				}

			}
		}

		return StyleAtts;
	}

	/**
	 * Builds the Swiper settings for one breakpoint.
	 *
	 * "Slides to scroll" is capped at the number of columns: scrolling
	 * more slides than are visible skips products, and with loop on it
	 * jams Swiper completely (e.g. 2 columns with the default 4 to scroll).
	 */
	function wpmozo_breakpoint_params( columns, spaceBetween, slidesToScroll ){

		let perView  = Math.max( 1, parseInt( columns, 10 ) || 1 ),
			perGroup = Math.max( 1, parseInt( slidesToScroll, 10 ) || 1 );

		return {
			slidesPerView: perView,
			spaceBetween: spaceBetween,
			slidesPerGroup: Math.min( perGroup, perView ),
		};

	}

	/**
	 * Whether the carousel should fade instead of slide.
	 *
	 * Swiper's fade stacks every visible slide on top of each other, so it only
	 * works with one product on screen. It is honoured when Columns is 1, and the
	 * caller then forces one column on tablet and mobile too. A saved "fade" with
	 * more columns falls back to sliding.
	 */
	function wpmozo_is_fade( atts ){

		return 'fade' === atts.Effect && 1 === parseInt( atts.Columns, 10 );

	}

	function wpmozo_prefers_reduced_motion(){

		return !! ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches );

	}

	/**
	 * Whether Swiper 9 can loop these slides without jumping or sticking.
	 *
	 * Swiper 9 loops by moving existing slides around (it no longer clones
	 * them), so it needs a full screen of slides plus the ones it moves
	 * (columns rounded up to a multiple of slides-to-scroll). When
	 * slides-to-scroll does not divide the columns, the slide count must
	 * also be a multiple of it.
	 */
	function wpmozo_can_loop( slidesCount, perView, perGroup ){

		let loopedSlides = Math.ceil( perView / perGroup ) * perGroup;

		if ( slidesCount < perView + loopedSlides ) {
			return false;
		}

		return 1 === perGroup || perView === perGroup || 0 === slidesCount % perGroup;

	}

	/**
	 * Turns Swiper's loop on or off for the current breakpoint.
	 *
	 * Runs on Swiper's "breakpoint" event. When there are not enough
	 * products to loop at this breakpoint, rewind is used instead so the
	 * next/prev buttons and autoplay still wrap around instead of
	 * stopping. Swiper 9 cannot switch loop between breakpoints itself,
	 * so this does it when the screen is resized across one.
	 */
	function wpmozo_sync_loop( swiper, loopEnabled, slidesCount ){

		let params = swiper.params,
			loop   = loopEnabled && wpmozo_can_loop( slidesCount, params.slidesPerView, params.slidesPerGroup );

		params.rewind = loopEnabled && ! loop;

		if ( loop === !! params.loop ) {
			return;
		}

		// Still inside init(): Swiper builds the loop right after this event.
		if ( ! swiper.initialized ) {
			params.loop = loop;
			return;
		}

		let realIndex = swiper.realIndex;

		// Puts the slides back in their original order; needs loop still on.
		if ( params.loop ) {
			swiper.loopDestroy();
		}

		params.loop = loop;
		swiper.updateSlides();

		if ( loop ) {
			swiper.loopCreate( realIndex );
		}
		swiper.slideToLoop( realIndex, 0, false );

		if ( swiper.pagination && swiper.pagination.el ) {
			swiper.pagination.render();
			swiper.pagination.update();
		}
		if ( swiper.navigation ) {
			swiper.navigation.update();
		}

	}

	function getAlignStyle( Align ){

		let style  = '',
			Nstyle = '';
		style     += 'text-align: ' + Align + ' !important;';
		if ( 'left' === Align ) {
			Nstyle += 'margin-right: auto !important;';
			Nstyle += 'margin-left: 0px !important;';
		} else if ( 'right' === Align ) {
			Nstyle += 'margin-right: 0px !important;';
			Nstyle += 'margin-left: auto !important;';
		} else if ( 'center' === Align ) {
			Nstyle += 'margin-right: auto !important;';
			Nstyle += 'margin-left: auto !important;';
		}
		let NNstyle = Nstyle += 'text-align: ' + Align + ' !important;';

		return {style: style, Nstyle: Nstyle, NNstyle: NNstyle};

	}

	function convetVarStyle( spacing ){

		for (const type in spacing) {
			let value = spacing[type];
			if ( value.startsWith( "var:" ) ) {
				let str       = value.replace( 'var:', 'var(--wp--' ).replace( /\|/g, '--' ) + ')';
				spacing[type] = str;
			}
		}

		return spacing;

	}

	function convetInlineStyle( options, atts ){

		let style = '';

		if ( 'undefined' !== typeof options.FontSize && '' !== options.FontSize ) {
			style += 'font-size: ' + options.FontSize + ' !important;';
		}
		if ( 'undefined' !== typeof options.FontAppearance ) {
			if ( 'undefined' !== typeof options.FontAppearance.fontStyle && '' !== options.FontAppearance.fontStyle ) {
				style += 'font-style: ' + options.FontAppearance.fontStyle + ' !important;';
			}
			if ( 'undefined' !== typeof options.FontAppearance.fontWeight && '' !== options.FontAppearance.fontWeight ) {
				style += 'font-weight: ' + options.FontAppearance.fontWeight + ' !important;';
			}
		}
		if ( 'undefined' !== typeof options.LetterSpacing && '' !== options.LetterSpacing ) {
			style += 'letter-spacing: ' + options.LetterSpacing + ' !important;';
		}
		if ( 'undefined' !== typeof options.Decoration && '' !== options.Decoration ) {
			style += 'text-decoration: ' + options.Decoration + ' !important;';
		}
		if ( 'undefined' !== typeof options.LetterCase && '' !== options.LetterCase ) {
			style += 'text-transform: ' + options.LetterCase + ' !important;';
		}
		if ( 'undefined' !== typeof options.LineHeight && '' !== options.LineHeight ) {
			style += 'line-height: ' + options.LineHeight + ' !important;';
		}

		if ( 'undefined' !== typeof options.text && '' !== options.text ) {
			style += 'color: ' + options.text + ' !important;';
		}
		if ( 'undefined' !== typeof options.background && '' !== options.background ) {
			style += 'background: ' + options.background + ' !important;';
		}

		if ( 'undefined' !== typeof options.width && '' !== options.width ) {
			style += 'width: ' + options.width + ' !important;';
		}
		if ( 'undefined' !== typeof options.height && '' !== options.height ) {
			style += 'height: ' + options.height + ' !important;';
		}

		if ( 'undefined' !== typeof options.border ) {
			if ( 'undefined' !== typeof options.border.width && '' !== options.border.width ) {
				let str = options.border.width;

				if ( 'undefined' !== typeof options.border.style && '' !== options.border.style ) {
					str += ' ' + options.border.style;
				} else {
					str += ' solid';
				}

				if ( 'undefined' !== typeof options.border.color && '' !== options.border.color ) {
					str += ' ' + options.border.color;
				}
				style += 'border: ' + str + ' !important;';
			}

			if ( 'undefined' !== typeof options.border.top && '' !== options.border.top ) {
				for (const border in options.border) {
					for (const borderItem in options.border[border]) {
						style += 'border-' + border + '-' + borderItem + ': ' + options.border[border][borderItem] + ' !important;';
					}
					if ( ! options.border[border].hasOwnProperty( 'style' ) ) {
						style += 'border-' + border + '-style: solid !important;';
					}
				}
			}
		}

		if ( 'undefined' !== typeof options.borderRadius && '' !== options.borderRadius ) {
			if ( 'undefined' !== typeof options.borderRadius.topLeft && '' !== options.borderRadius.topLeft ) {
				style += 'border-top-left-radius: ' + options.borderRadius.topLeft + ' !important;';
			}
			if ( 'undefined' !== typeof options.borderRadius.topRight && '' !== options.borderRadius.topRight ) {
				style += 'border-top-right-radius: ' + options.borderRadius.topRight + ' !important;';
			}
			if ( 'undefined' !== typeof options.borderRadius.bottomLeft && '' !== options.borderRadius.bottomLeft ) {
				style += 'border-bottom-left-radius: ' + options.borderRadius.bottomLeft + ' !important;';
			}
			if ( 'undefined' !== typeof options.borderRadius.bottomRight && '' !== options.borderRadius.bottomRight ) {
				style += 'border-bottom-right-radius: ' + options.borderRadius.bottomRight + ' !important;';
			}

			if ( 'undefined' == typeof options.borderRadius.topLeft ) {
				style += 'border-radius: ' + options.borderRadius + ' !important;';
			}
		}

		if ( 'undefined' !== typeof options.padding && '' !== options.padding && (
			'undefined' !== typeof options.padding.top ||
			'undefined' !== typeof options.padding.right ||
			'undefined' !== typeof options.padding.bottom ||
			'undefined' !== typeof options.padding.left ) ) {
			let spacing = convetVarStyle( options.padding );
			for (const padding in options.padding) {
				if ( 'undefined' !== typeof spacing[padding] && '' !== spacing[padding] ) {
					style += 'padding-' + padding + ': ' + spacing[padding] + ' !important;';
				}
			}
		}
		if ( 'undefined' !== typeof options.margin && '' !== options.margin && (
			'undefined' !== typeof options.margin.top ||
			'undefined' !== typeof options.margin.right ||
			'undefined' !== typeof options.margin.bottom ||
			'undefined' !== typeof options.margin.left ) ) {
			let spacing = convetVarStyle( options.margin );
			for (const margin in options.margin) {
				if ( 'undefined' !== typeof spacing[margin] && '' !== spacing[margin] ) {
					style += 'margin-' + margin + ': ' + spacing[margin] + ' !important;';
				}
			}
		}
		if ( 'undefined' !== typeof options.position && '' !== options.position && (
			'undefined' !== typeof options.position.top ||
			'undefined' !== typeof options.position.right ||
			'undefined' !== typeof options.position.bottom ||
			'undefined' !== typeof options.position.left ) ) {
			let spacing = convetVarStyle( options.position );
			for (const position in options.position) {
				style += position + ': ' + spacing[position] + ' !important;';
			}
			if ( 'undefined' !== typeof spacing['top'] && '' !== spacing.top && 'undefined' === typeof spacing['bottom'] ) {
				style += 'bottom: auto !important;';
			}
			if ( 'undefined' !== typeof spacing['bottom'] && '' !== spacing.bottom && 'undefined' === typeof spacing['top'] ) {
				style += 'top: auto !important;';
			}
			if ( 'undefined' !== typeof spacing['right'] && '' !== spacing.right && 'undefined' === typeof spacing['left'] ) {
				style += 'left: auto !important;';
			}
			if ( 'undefined' !== typeof spacing['left'] && '' !== spacing.left && 'undefined' === typeof spacing['right'] ) {
				style += 'right: auto !important;';
			}
			style += 'position: absolute !important;';
		}

		return style;

	}

} )( jQuery );
