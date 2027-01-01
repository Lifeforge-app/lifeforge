import chalk from 'chalk'
import OpenAI from 'openai'
import z from 'zod'

import { createServiceLogger } from '@/core/functions/logging'
import { zodTextFormat } from '@/core/functions/utils/zodResponseFormat'

import { AIProvider } from './index'

const LOGGER = createServiceLogger('AI')

async function fetchOpenAI<
  T extends z.ZodTypeAny | undefined = undefined
>(params: {
  model: string
  messages: OpenAI.ChatCompletionMessageParam[]
  apiKey?: string
  structure?: T
}): Promise<(T extends z.ZodTypeAny ? z.infer<T> : string) | null> {
  const { model, messages, apiKey, structure } = params

  if (!apiKey) {
    throw new Error('API key is required for OpenAI provider')
  }

  const client = new OpenAI({ apiKey })

  if (structure) {
    const completion = await client.responses.parse({
      model,
      input: messages as never,
      text: {
        format: zodTextFormat(structure, 'response')
      }
    })

    const parsedResponse = completion.output_parsed

    if (!parsedResponse) {
      LOGGER.error('No structured response received from OpenAI model.')

      return null
    }

    LOGGER.debug(
      `Received structured response (${chalk.blue(Object.keys(parsedResponse).length)} fields) from OpenAI model: ${chalk.green(model)}`
    )

    return parsedResponse as T extends z.ZodTypeAny ? z.infer<T> : string
  }

  const response = await client.responses.create({
    input: messages as never,
    model
  })

  const res = response.output_text

  if (!res) {
    LOGGER.error('No text response received from OpenAI model.')

    return null
  }

  LOGGER.debug(
    `Received text response (${chalk.blue(res.length)} characters) from OpenAI model: ${chalk.green(model)}`
  )

  return res as T extends z.ZodTypeAny ? z.infer<T> : string
}

export const OPENAI_PROVIDER: AIProvider = {
  name: 'openai',
  requireAPIKey: true,
  fetch: fetchOpenAI
}
