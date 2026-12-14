<?php
/**
 * Plugin Name:       RCVDA Public Sector Apprenticeship Target
 * Description:       Living dashboard of public sector apprenticeship target achievement for ten Tees Valley anchor institutions, via the [rcvda_apprenticeship_target] shortcode. KPI tiles, hand-built SVG charts against the 2.3% target, a year-by-year table and England benchmarks, read live from the public open-data repo over the jsDelivr CDN with automatic fallback to a bundled copy. Data lives in rcvda/tees-valley-public-sector-apprenticeship-target.
 * Version:           0.1.1
 * Author:            RCVDA
 * License:           GPL-2.0-or-later
 * Text Domain:       rcvda-apprenticeship-target
 * Update URI:        https://github.com/rcvda/rcvda-apprenticeship-target
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_AT_VER', '0.1.1' );
define( 'RCVDA_AT_URL', plugin_dir_url( __FILE__ ) );
define( 'RCVDA_AT_DIR', plugin_dir_path( __FILE__ ) );

/**
 * Default git ref (branch or release tag) used to build the live jsDelivr URLs.
 * Override per dashboard with the `ref` shortcode attribute, or globally with the
 * `rcvda_at_ref` filter.
 */
function rcvda_at_default_ref() {
	return apply_filters( 'rcvda_at_ref', 'main' );
}

/**
 * Registry of datasets this dashboard can render, keyed by a short slug.
 */
function rcvda_at_datasets() {
	$datasets = array(
		'tees-valley' => array(
			'repo'  => 'rcvda/tees-valley-public-sector-apprenticeship-target',
			'data'  => 'data/apprenticeship-target-data.json',
			'label' => 'Tees Valley',
		),
	);
	return apply_filters( 'rcvda_at_datasets', $datasets );
}

/** Build a jsDelivr CDN URL for a repo file at a given ref. */
function rcvda_at_cdn_url( $repo, $path, $ref = '' ) {
	$ref = $ref ? $ref : rcvda_at_default_ref();
	return sprintf( 'https://cdn.jsdelivr.net/gh/%s@%s/%s', $repo, rawurlencode( $ref ), ltrim( $path, '/' ) );
}

/** Register (but do not enqueue) assets. Enqueued on demand by the shortcode. */
function rcvda_at_register_assets() {
	wp_register_style( 'rcvda-at', RCVDA_AT_URL . 'assets/css/at.css', array(), RCVDA_AT_VER );
	wp_register_script( 'rcvda-at', RCVDA_AT_URL . 'assets/js/at.js', array(), RCVDA_AT_VER, true );
}
add_action( 'init', 'rcvda_at_register_assets' );

/**
 * [rcvda_apprenticeship_target data="tees-valley" source="live" ref="" title=""]
 *
 * data   — dataset slug from the registry (default "tees-valley").
 * source — "live" (default): load from the jsDelivr CDN, falling back to the copy
 *          bundled inside the plugin if the CDN is unreachable. "bundled": use only
 *          the bundled copy — self-contained, zero external request.
 * ref    — git branch or release tag for live data (default: filterable "main").
 * title  — heading shown in the masthead. Default is none, so the WordPress page
 *          title stands alone.
 */
function rcvda_at_shortcode( $atts ) {
	$atts = shortcode_atts(
		array( 'data' => 'tees-valley', 'source' => 'live', 'ref' => '', 'title' => '' ),
		$atts,
		'rcvda_apprenticeship_target'
	);

	wp_enqueue_style( 'rcvda-at' );
	wp_enqueue_script( 'rcvda-at' );

	$datasets = rcvda_at_datasets();
	$data     = trim( $atts['data'] );
	$set      = isset( $datasets[ $data ] ) ? $datasets[ $data ] : null;
	$source   = ( 'bundled' === strtolower( $atts['source'] ) ) ? 'bundled' : 'live';

	$bundled = RCVDA_AT_URL . 'assets/data/apprenticeship-target-data.json';

	if ( $set && 'live' === $source ) {
		$src = rcvda_at_cdn_url( $set['repo'], $set['data'], $atts['ref'] );
		$fb  = $bundled;
	} else {
		$src = $bundled;
		$fb  = '';
	}

	$title = trim( $atts['title'] );
	if ( 'none' === strtolower( $title ) ) { $title = ''; }
	$area = ( $set && isset( $set['label'] ) ) ? $set['label'] : 'Tees Valley';

	static $n = 0; $n++;
	$id = 'rcvda-at-' . $n;

	return sprintf(
		'<div class="rcvda-at" id="%s" data-src="%s" data-fallback="%s" data-title="%s" data-area="%s"></div>',
		esc_attr( $id ), esc_url( $src ), esc_url( $fb ), esc_attr( $title ), esc_attr( $area )
	);
}
add_shortcode( 'rcvda_apprenticeship_target', 'rcvda_at_shortcode' );
