( function ( wp ) {
	const { addFilter } = wp.hooks;
	const { createHigherOrderComponent } = wp.compose;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls } = wp.blockEditor;
	const { PanelBody, SelectControl } = wp.components;
	const { __ } = wp.i18n;

	const OPTIONS = [
		{ label: __( 'None', 'animate-appearance' ), value: '' },
		{ label: __( 'Fade in, transition up', 'animate-appearance' ), value: 'fade-up' },
		{ label: __( 'Fade in, transition down', 'animate-appearance' ), value: 'fade-down' },
		{ label: __( 'Fade in, children staggered', 'animate-appearance' ), value: 'fade-stagger' },
	];

	// Add the attribute to every block.
	addFilter( 'blocks.registerBlockType', 'animate-appearance/attribute', function ( settings ) {
		settings.attributes = Object.assign( {}, settings.attributes, {
			animateAppearance: { type: 'string', default: '' },
		} );
		return settings;
	} );

	// Add the control to every block's sidebar.
	const withControl = createHigherOrderComponent( function ( BlockEdit ) {
		return function ( props ) {
			if ( ! props.isSelected ) {
				return el( BlockEdit, props );
			}
			const value = props.attributes.animateAppearance || '';
			return el(
				Fragment,
				null,
				el( BlockEdit, props ),
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{
							title: __( 'Animate Appearance', 'animate-appearance' ),
							initialOpen: !! value,
						},
						el( SelectControl, {
							label: __( 'Animation', 'animate-appearance' ),
							help: __( 'Plays once when the block scrolls into view on the front end.', 'animate-appearance' ),
							value: value,
							options: OPTIONS,
							onChange: function ( next ) {
								props.setAttributes( { animateAppearance: next } );
							},
							__nextHasNoMarginBottom: true,
							__next40pxDefaultSize: true,
						} )
					)
				)
			);
		};
	}, 'withAnimateAppearanceControl' );

	addFilter( 'editor.BlockEdit', 'animate-appearance/control', withControl );
} )( window.wp );
