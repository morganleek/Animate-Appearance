( function () {
	var SELECTOR = '.aa-animate';
	var STAGGER = 'aa-animate--fade-stagger';
	var ITEM = 'aa-animate__item';
	var VISIBLE = 'is-visible';

	// Elements currently waiting to scroll into view.
	var pending = new WeakSet();

	// The elements a staggered block animates: its children, or the children
	// of its inner container (classic group blocks).
	function staggerParent( container ) {
		var children = container.children;
		if ( children.length === 1 && /__inner-container\b/.test( children[ 0 ].className ) ) {
			return children[ 0 ];
		}
		return container;
	}

	// Mark items and number them so CSS can delay each one.
	function prepareItems( items ) {
		for ( var i = 0; i < items.length; i++ ) {
			items[ i ].classList.add( ITEM );
			items[ i ].style.setProperty( '--aa-index', i );
		}
	}

	function revealItems( items ) {
		for ( var i = 0; i < items.length; i++ ) {
			items[ i ].classList.add( VISIBLE );
		}
	}

	function reveal( node ) {
		node.classList.add( VISIBLE );
		if ( node.classList.contains( STAGGER ) ) {
			revealItems( staggerParent( node ).children );
		}
	}

	var observer =
		'IntersectionObserver' in window
			? new IntersectionObserver(
					function ( entries ) {
						entries.forEach( function ( entry ) {
							if ( entry.isIntersecting ) {
								observer.unobserve( entry.target );
								pending.delete( entry.target );
								reveal( entry.target );
							}
						} );
					},
					{ rootMargin: '0px 0px -10% 0px', threshold: 0 }
			  )
			: null;

	function setup( node ) {
		if ( pending.has( node ) || node.classList.contains( VISIBLE ) ) {
			return;
		}
		if ( node.classList.contains( STAGGER ) ) {
			prepareItems( staggerParent( node ).children );
		}
		if ( ! observer ) {
			reveal( node );
			return;
		}
		pending.add( node );
		observer.observe( node );
	}

	function scan( root ) {
		if ( root.matches && root.matches( SELECTOR ) ) {
			setup( root );
		}
		if ( root.querySelectorAll ) {
			root.querySelectorAll( SELECTOR ).forEach( setup );
		}
	}

	// New children added to a staggered block that has already been revealed
	// (e.g. "load more"): stagger them in as their own batch.
	function handleAddedItems( parent, added ) {
		var container = parent.classList.contains( STAGGER ) ? parent : parent.parentElement;
		if ( ! container || ! container.classList.contains( STAGGER ) || staggerParent( container ) !== parent ) {
			return;
		}
		if ( ! container.classList.contains( VISIBLE ) ) {
			// Not revealed yet: renumber so the new items join the batch.
			prepareItems( parent.children );
			return;
		}
		prepareItems( added );
		// Commit the hidden state before revealing so the transition runs.
		void parent.offsetHeight;
		requestAnimationFrame( function () {
			revealItems( added );
		} );
	}

	function onMutations( mutations ) {
		mutations.forEach( function ( mutation ) {
			if ( mutation.type === 'attributes' ) {
				// An element morphed into an animated block (e.g. the
				// Interactivity API router reusing a DOM node).
				var target = mutation.target;
				if ( target.matches( SELECTOR ) && ! target.classList.contains( VISIBLE ) ) {
					setup( target );
				}
				return;
			}

			var added = [];
			mutation.addedNodes.forEach( function ( node ) {
				if ( node.nodeType === 1 ) {
					added.push( node );
					scan( node );
				}
			} );
			if ( added.length ) {
				handleAddedItems( mutation.target, added );
			}
		} );
	}

	function init() {
		scan( document );
		if ( 'MutationObserver' in window ) {
			new MutationObserver( onMutations ).observe( document.body, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: [ 'class' ],
			} );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
} )();
