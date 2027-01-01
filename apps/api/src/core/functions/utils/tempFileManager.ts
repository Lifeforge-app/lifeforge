import fs from 'fs'
import path from 'path'

import { ITempFileManager } from '@lifeforge/server-utils'

const TEMP_FILE_DIR = '.temp'

// Ensure temp directory exists
if (!fs.existsSync(TEMP_FILE_DIR)) {
  fs.mkdirSync(TEMP_FILE_DIR)
}

class TempFileManager implements ITempFileManager {
  private readonly FILE_PATH: string

  constructor(
    fileName: `${string}.json`,
    private readonly JSON_TYPE: 'object' | 'array' = 'array'
  ) {
    if (!fileName.endsWith('.json')) {
      throw new Error('Invalid temp file name, must be a .json file')
    }

    this.FILE_PATH = path.join(TEMP_FILE_DIR, fileName)
    this.createFileIfAbsent()
  }

  private createFileIfAbsent(): void {
    if (!fs.existsSync(this.FILE_PATH)) {
      fs.writeFileSync(this.FILE_PATH, this.JSON_TYPE === 'array' ? '[]' : '{}')
    }
  }

  public read<T>(): T {
    const fileContent = fs.readFileSync(this.FILE_PATH)

    try {
      const parsed = JSON.parse(fileContent.toString())

      return parsed as T
    } catch {
      throw new Error('Invalid JSON in temp file')
    }
  }

  public write(data: Buffer | string): void {
    fs.writeFileSync(this.FILE_PATH, data)
  }
}

export default TempFileManager
