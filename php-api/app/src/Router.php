<?php
declare(strict_types=1);

namespace Aaemi\Api;

use Aaemi\Api\Http\HttpError;
use Aaemi\Api\Http\Request;

/** Minimal exact-path router. */
final class Router
{
    /** @var array<string, array<string, callable(Request): void>> */
    private array $routes = [];

    /** @param callable(Request): void $handler */
    public function add(string $method, string $path, callable $handler): void
    {
        $this->routes[$path][strtoupper($method)] = $handler;
    }

    public function dispatch(Request $request): void
    {
        $byMethod = $this->routes[$request->path] ?? null;
        if ($byMethod === null) {
            throw new HttpError(404, 'not_found', 'Not found.');
        }
        $handler = $byMethod[$request->method] ?? null;
        if ($handler === null) {
            throw new HttpError(405, 'method_not_allowed', 'Method not allowed.', [], [
                'Allow' => implode(', ', array_keys($byMethod)),
            ]);
        }
        $handler($request);
    }
}
