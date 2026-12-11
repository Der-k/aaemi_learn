<?php
declare(strict_types=1);

namespace Aaemi\Api;

use Aaemi\Api\Controllers\CatalogueController;
use Aaemi\Api\Controllers\ContactController;
use Aaemi\Api\Controllers\NewsletterController;
use Aaemi\Api\Http\Cors;
use Aaemi\Api\Http\HttpError;
use Aaemi\Api\Http\Request;
use Aaemi\Api\Http\Response;
use Throwable;

final class App
{
    public static function run(string $configPath): void
    {
        ini_set('display_errors', '0');
        $logger = new Logger(AAEMI_API_APP_DIR . '/logs');

        try {
            $config = Config::load($configPath);
            $ctx = new Context($config);
            $logger = $ctx->logger;
            $request = Request::fromGlobals();

            $cors = new Cors(array_values((array) $config->get('allowed_origins', [])));
            if ($cors->handle($request)) {
                return;
            }

            $contact = new ContactController($ctx);
            $newsletter = new NewsletterController($ctx);
            $catalogue = new CatalogueController($ctx);

            $router = new Router();
            $router->add('GET', '/v1/health', static fn () => Response::ok(['service' => 'aaemi-forms-api', 'version' => '1']));
            $router->add('GET', '/v1/catalogue', [$catalogue, 'show']);
            $router->add('POST', '/v1/contact', [$contact, 'submit']);
            $router->add('POST', '/v1/newsletter/subscribe', [$newsletter, 'subscribe']);
            $router->add('POST', '/v1/newsletter/confirm', [$newsletter, 'confirm']);
            $router->add('POST', '/v1/newsletter/unsubscribe', [$newsletter, 'unsubscribe']);
            $router->dispatch($request);
        } catch (HttpError $e) {
            Response::error($e);
        } catch (Throwable $e) {
            // Full detail goes to the log only; the client gets a generic message.
            $logger->error('Unhandled error', [
                'type' => $e::class,
                'message' => $e->getMessage(),
                'file' => basename($e->getFile()) . ':' . $e->getLine(),
            ]);
            Response::error(new HttpError(500, 'server_error', 'Something went wrong. Please try again later.'));
        }
    }
}
