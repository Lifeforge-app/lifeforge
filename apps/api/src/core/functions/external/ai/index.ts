import chalk from 'chalk'
import OpenAI from 'openai'
import z from 'zod'

import { ClientError, FetchAIFunc } from '@lifeforge/server-utils'

import getAPIKeyFactory, {
  validateCallerAccess
} from '@/core/functions/database/getAPIKey'
import { createServiceLogger } from '@/core/functions/logging'

import { getProvider, registerProvider } from './providers'
import { DEEPSEEK_PROVIDER } from './providers/deepseek.provider'
import { GROQ_PROVIDER } from './providers/groq.provider'
import { OLLAMA_PROVIDER } from './providers/ollama.provider'
import { OPENAI_PROVIDER } from './providers/openai.provider'
import { OPENROUTER_PROVIDER } from './providers/openrouter.provider'

const LOGGER = createServiceLogger('AI')

registerProvider('openai', OPENAI_PROVIDER)
registerProvider('groq', GROQ_PROVIDER)
registerProvider('ollama', OLLAMA_PROVIDER)
registerProvider('deepseek', DEEPSEEK_PROVIDER)
registerProvider('openrouter', OPENROUTER_PROVIDER)

type CallerModule = { source: 'app' | 'core'; id: string }

type AIProvider = 'groq' | 'openai' | 'ollama' | 'deepseek' | 'openrouter'

type FetchAIArgs<T extends z.ZodTypeAny | undefined = undefined> = {
  provider: AIProvider
  model: string
  messages: OpenAI.ChatCompletionMessageParam[]
  structure?: T
}

async function fetchAI<T extends z.ZodTypeAny | undefined = undefined>(
  callerModule: CallerModule,
  { provider, model, messages, structure }: FetchAIArgs<T>
): Promise<(T extends z.ZodTypeAny ? z.infer<T> : string) | null> {
  const aiProvider = getProvider(provider)

  if (!aiProvider) {
    throw new ClientError(`AI provider ${provider} is not registered.`)
  }

  let apiKey: string | undefined

  if (aiProvider.requireAPIKey) {
    await validateCallerAccess(callerModule, provider)

    const fetchedKey = await getAPIKeyFactory(callerModule)(provider)

    if (!fetchedKey) {
      throw new ClientError(`API key for ${provider} not found.`)
    }
    apiKey = fetchedKey
  }

  LOGGER.debug(
    `${chalk.blue(callerModule)} is sending ${chalk.blue(messages.length)} message(s) to ${chalk.green(
      model
    )} on provider ${chalk.green(provider)} using model: ${chalk.green(model)}.`
  )

  return aiProvider.fetch({
    model,
    messages,
    apiKey,
    structure
  })
}

/**
 * Binds `fetchAI` to the caller module (resolved from the route context) so it
 * doesn't need to detect the caller at runtime.
 */
export default function createFetchAI(
  callerModule: CallerModule | undefined
): FetchAIFunc {
  function boundFetchAI<T extends z.ZodTypeAny | undefined = undefined>(
    args: FetchAIArgs<T>
  ): Promise<(T extends z.ZodTypeAny ? z.infer<T> : string) | null> {
    if (!callerModule) {
      throw new Error(
        'Unable to determine caller module for API key validation.'
      )
    }

    return fetchAI(callerModule, args)
  }

  return boundFetchAI as FetchAIFunc
}

export { getProvider, registerProvider } from './providers'
