<?php
/**
 * Plugin Name:       Animate Appearance
 * Description:       Adds scroll-triggered appearance animations to any block: fade in transition up, fade in transition down, or fade in with staggered children.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Morgan Leek
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       animate-appearance
 *
 * @package AnimateAppearance
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ANIMATE_APPEARANCE_VERSION', '1.0.0' );
define( 'ANIMATE_APPEARANCE_URL', plugin_dir_url( __FILE__ ) );

/**
 * Allowed animation values => CSS modifier.
 */
function animate_appearance_effects() {
	return array(
		'fade-up'      => 'aa-animate--fade-up',
		'fade-down'    => 'aa-animate--fade-down',
		'fade-stagger' => 'aa-animate--fade-stagger',
	);
}

/**
 * Register the attribute on every block server-side so dynamic blocks
 * (and REST block renderers) accept it.
 */
function animate_appearance_register_attribute( $args ) {
	if ( ! isset( $args['attributes'] ) || ! is_array( $args['attributes'] ) ) {
		$args['attributes'] = array();
	}
	$args['attributes']['animateAppearance'] = array(
		'type'    => 'string',
		'default' => '',
	);
	return $args;
}
add_filter( 'register_block_type_args', 'animate_appearance_register_attribute' );

/**
 * Register front-end assets.
 */
function animate_appearance_register_assets() {
	wp_register_style(
		'animate-appearance',
		ANIMATE_APPEARANCE_URL . 'assets/animate-appearance.css',
		array(),
		ANIMATE_APPEARANCE_VERSION
	);
	wp_register_script(
		'animate-appearance',
		ANIMATE_APPEARANCE_URL . 'assets/animate-appearance.js',
		array(),
		ANIMATE_APPEARANCE_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
}
add_action( 'init', 'animate_appearance_register_assets' );

/**
 * Load the front-end assets on every page. They are tiny, and content
 * containing animated blocks can arrive after the initial load (Interactivity
 * API router navigation, load-more and filter plugins), so loading them only
 * when the first page view uses an animation is not enough.
 */
function animate_appearance_enqueue_assets() {
	wp_enqueue_style( 'animate-appearance' );
	wp_enqueue_script( 'animate-appearance' );
}
add_action( 'wp_enqueue_scripts', 'animate_appearance_enqueue_assets' );

/**
 * Add animation classes to the block's outer element on render.
 */
function animate_appearance_render_block( $block_content, $block ) {
	if ( empty( $block['attrs']['animateAppearance'] ) || '' === trim( $block_content ) || is_admin() ) {
		return $block_content;
	}

	$effects = animate_appearance_effects();
	$effect  = $block['attrs']['animateAppearance'];
	if ( ! isset( $effects[ $effect ] ) ) {
		return $block_content;
	}

	$processor = new WP_HTML_Tag_Processor( $block_content );
	if ( ! $processor->next_tag() ) {
		return $block_content;
	}
	$processor->add_class( 'aa-animate' );
	$processor->add_class( $effects[ $effect ] );

	return $processor->get_updated_html();
}
add_filter( 'render_block', 'animate_appearance_render_block', 10, 2 );

/**
 * Editor controls.
 */
function animate_appearance_editor_assets() {
	wp_enqueue_script(
		'animate-appearance-editor',
		ANIMATE_APPEARANCE_URL . 'assets/editor.js',
		array( 'wp-hooks', 'wp-compose', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
		ANIMATE_APPEARANCE_VERSION,
		true
	);
	wp_set_script_translations( 'animate-appearance-editor', 'animate-appearance' );
}
add_action( 'enqueue_block_editor_assets', 'animate_appearance_editor_assets' );
