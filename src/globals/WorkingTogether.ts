import type { Field, GlobalConfig } from 'payload'
import { DEFAULT_ENGAGEMENTS, DEFAULT_WORKING_TOGETHER, WORKING_TOGETHER_KEYS } from '../data/workingTogetherContent'

function engagementFields(model: (typeof DEFAULT_ENGAGEMENTS)[number]): Field[] {
  return [
    { name: 'name', type: 'text', required: true, defaultValue: model.name },
    { name: 'availability', type: 'text', required: true, defaultValue: model.availability },
    { name: 'summary', type: 'textarea', label: 'Card summary', required: true, defaultValue: model.summary },
    { name: 'description', type: 'textarea', label: 'Full description', required: true, defaultValue: model.description },
    {
      name: 'steps',
      type: 'array',
      label: 'What you get',
      labels: { singular: 'Item', plural: 'Items' },
      required: true,
      minRows: 1,
      defaultValue: model.steps.map((text) => ({ text })),
      fields: [{ name: 'text', type: 'textarea', label: 'Description', required: true }],
    },
    {
      name: 'examples',
      type: 'relationship',
      label: 'Example projects',
      relationTo: 'projects',
      hasMany: true,
      admin: { description: 'Choose projects and drag to set their display order. Leave empty to hide examples.' },
    },
  ]
}

/**
 * The Working together page on valdivia.works. Prices, billing terms and a
 * contact heading were edited here too; the code no longer reads them, and
 * their columns stay in the database.
 */
export const WorkingTogether: GlobalConfig = {
  slug: 'working-together',
  label: 'Working together',
  admin: { description: 'The valdivia.works/working-together page. No page links to it, so share its link. Saving updates the live page.' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page',
          fields: [
            { name: 'title', type: 'text', required: true, defaultValue: DEFAULT_WORKING_TOGETHER.title },
            { name: 'introduction', type: 'textarea', required: true, defaultValue: DEFAULT_WORKING_TOGETHER.introduction },
          ],
        },
        ...DEFAULT_ENGAGEMENTS.map((model, index) => ({
          label: model.name,
          fields: [{ name: WORKING_TOGETHER_KEYS[index], type: 'group' as const, label: false as const, fields: engagementFields(model) }],
        })),
      ],
    },
  ],
}
