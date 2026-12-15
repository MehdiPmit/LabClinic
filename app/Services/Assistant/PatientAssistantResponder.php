<?php

namespace App\Services\Assistant;

use App\Ai\Agents\PatientAssistantAgent;
use App\Enums\AssistantMode;
use Illuminate\Http\Client\RequestException;
use Illuminate\Validation\ValidationException;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Exceptions\InvalidApiKeyException;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Laravel\Ai\Exceptions\ProviderOverloadedException;
use Laravel\Ai\Exceptions\RateLimitedException;
use Laravel\Ai\Messages\Message;

class PatientAssistantResponder
{
    /**
     * @param  list<Message>  $history
     */
    public function respond(
        string $question,
        string $clinicContext,
        array $history,
        AssistantMode $mode = AssistantMode::PATIENT,
    ): string {
        $model = (string) config('ai.providers.groq.models.text.default', 'openai/gpt-oss-20b');

        try {
            $response = (new PatientAssistantAgent($clinicContext, $history, $mode))->prompt(
                $question,
                provider: Lab::Groq,
                model: $model,
                timeout: 30,
            );
        } catch (InvalidApiKeyException) {
            throw ValidationException::withMessages([
                'message' => __('The Groq API key is invalid. Ask the administrator to replace GROQ_API_KEY.'),
            ]);
        } catch (RequestException $exception) {
            if ($exception->response->status() === 404) {
                throw ValidationException::withMessages([
                    'message' => __('The configured Groq model (:model) is unavailable. Ask the administrator to update GROQ_MODEL and restart the server.', ['model' => $model]),
                ]);
            }

            throw ValidationException::withMessages([
                'message' => __('The AI assistant is temporarily unavailable. Please try again in a moment.'),
            ]);
        } catch (RateLimitedException|ProviderOverloadedException|ProviderConnectionException) {
            throw ValidationException::withMessages([
                'message' => __('The AI assistant is temporarily unavailable. Please try again in a moment.'),
            ]);
        }

        return trim($response->text);
    }
}
