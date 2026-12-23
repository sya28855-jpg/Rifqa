import { readFileSync } from 'node:fs'
import { questionBank } from './src/questionBank.js'

const chapters = JSON.parse(readFileSync('public/quran.json', 'utf8'))
export const { quiz, validTopic } = questionBank(chapters)
