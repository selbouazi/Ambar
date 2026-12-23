import { defineCliConfig } from 'sanity/cli'
import proyecto from './proyecto.json'

export default defineCliConfig({
  api: { projectId: proyecto.projectId || 'falta-id', dataset: proyecto.dataset },
  // El panel se publica en https://<studioHost>.sanity.studio
  studioHost: proyecto.studioHost || undefined,
})
