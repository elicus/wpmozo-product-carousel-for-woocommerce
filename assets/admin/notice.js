( function () {
	const notice = document.querySelector( '.wpmozo-product-carousel-notice' );
	if ( ! notice || ! window.wpmozoProductCarouselNotice ) {
		return;
	}

	const settings = window.wpmozoProductCarouselNotice;

	function post( action, data ) {
		const body = new FormData();
		body.append( 'action', action );
		body.append( 'nonce', settings.nonce );
		Object.keys( data ).forEach( ( key ) => body.append( key, data[ key ] ) );

		return fetch( window.ajaxurl, {
			method: 'POST',
			credentials: 'same-origin',
			body,
		} ).then( ( response ) => response.json() );
	}

	function answerReview( choice ) {
		// Fire and forget: if saving fails the notice simply comes back on the next visit.
		post( 'wpmozo_product_carousel_review', { choice } ).catch( () => {} );
	}

	notice.addEventListener( 'click', ( event ) => {
		const button = event.target.closest( 'button[data-choice]' );
		if ( button ) {
			answerReview( button.dataset.choice );
			notice.remove();
			return;
		}

		// WordPress adds the close button and hides the notice itself, but only for this page load.
		if ( event.target.closest( '.notice-dismiss' ) ) {
			answerReview( 'later' );
		}
	} );

	const form = notice.querySelector( '.wpmozo-product-carousel-notice-email' );
	if ( ! form ) {
		return;
	}

	const submit = form.querySelector( 'button[type="submit"]' );

	form.addEventListener( 'submit', ( event ) => {
		event.preventDefault();
		submit.disabled = true;

		const error = form.querySelector( '.wpmozo-product-carousel-notice-error' );
		if ( error ) {
			error.remove();
		}

		post( 'wpmozo_product_carousel_subscribe', { email: form.elements.email.value } )
			.then( ( result ) => {
				if ( ! result.success ) {
					throw new Error();
				}

				// Swap the contents, not the form, so the divider above it stays.
				const done = document.createElement( 'p' );
				done.textContent = settings.done;
				form.replaceChildren( done );
			} )
			.catch( () => {
				const message = document.createElement( 'p' );
				message.className = 'wpmozo-product-carousel-notice-error';
				message.textContent = settings.failed;
				form.append( message );
				submit.disabled = false;
			} );
	} );
}() );
