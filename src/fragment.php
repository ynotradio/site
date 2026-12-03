<?php
// PROTOTYPE: same-origin proxy so htmx in the browser can load fragments
// (FRAGMENT_MODE=client) without CORS. See lib/Fragment.php.
require_once __DIR__ . '/partials/__env_loader.php';
require_once __DIR__ . '/lib/Fragment.php';

use YNotRadio\Lib\Fragment;

$name = $_GET['name'] ?? '';
$query = $_GET;
unset($query['name']);

$html = Fragment::fetch($name, $_ENV, $query);
if ($html === null) {
    http_response_code(in_array($name, Fragment::ALLOWED, true) ? 502 : 404);
    exit;
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=60');
echo $html;
