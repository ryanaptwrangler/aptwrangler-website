<?php
// Video-open alert relay. The Zapier hook URL lives only on the server in
// public_html/.aw-private/ping-hook.php (never in git, never in the pages).
header('Content-Type: text/plain');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }

$slug = $_POST['slug'] ?? '';
if (!preg_match('/^[a-z0-9-]{4,40}$/', $slug)) { http_response_code(400); exit; }
$page = __DIR__ . '/' . $slug . '.html';
if (!is_file($page)) { http_response_code(404); exit; }

// The client name comes from the page itself, so nobody can send a fake name.
$html = file_get_contents($page);
if (!preg_match('/var C=("(?:[^"\\\\]|\\\\.)*")/', $html, $m)) { http_response_code(204); exit; }
$client = json_decode($m[1]);
if (!is_string($client) || $client === '') { http_response_code(204); exit; }

$cfg = dirname(__DIR__) . '/.aw-private/ping-hook.php';
if (!is_file($cfg)) { http_response_code(503); exit; }
$hook = include $cfg;
if (!is_string($hook) || strpos($hook, 'https://hooks.zapier.com/') !== 0) { http_response_code(503); exit; }

// At most one alert per video every 10 minutes.
$lock = sys_get_temp_dir() . '/aw-ping-' . $slug;
if (is_file($lock) && time() - filemtime($lock) < 600) { http_response_code(204); exit; }
@touch($lock);

$device = substr(preg_replace('/[^A-Za-z ]/', '', (string)($_POST['device'] ?? '')), 0, 20);
$body = http_build_query([
  'client' => $client,
  'slug'   => $slug,
  'url'    => 'https://aptwrangler.com/tour/' . $slug . '.html',
  'device' => $device,
]);

if (function_exists('curl_init')) {
  $ch = curl_init($hook);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body,
    CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
  curl_exec($ch);
  curl_close($ch);
} else {
  @file_get_contents($hook, false, stream_context_create(['http' => [
    'method' => 'POST', 'timeout' => 8,
    'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
    'content' => $body]]));
}
http_response_code(204);
