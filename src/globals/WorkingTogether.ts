import type { Field, GlobalConfig } from 'payload'
import { DEFAULT_ENGAGEMENTS, DEFAULT_WORKING_TOGETHER, WORKING_TOGETHER_KEYS } from '../data/workingTogetherContent'

function engagementFields(model: (typeof DEFAULT_ENGAGEMENTS)[number]): Field[] {
  return [
    { name: 'name', type: 'text', required: true, defaultValue: model.name },
    {
      type: 'row',
      fields: [
        { name: 'price', type: 'text', required: true, defaultValue: model.price, admin: { width: '50%' } },
        { name: 'cadence', type: 'text', label: 'Billing cadence', required: true, defaultValue: model.cadence, admin: { width: '50%' } },
      ],
    },
    { name: 'availability', type: 'text', required: true, defaultValue: model.availability },
    { name: 'summary', type: 'textarea', label: 'Card summary', required: true, defaultValue: model.summary },
    { name: 'description', type: 'textarea', label: 'Full description', required: true, defaultValue: model.description },
    { name: 'terms', type: 'textarea', label: 'Billing terms', required: true, defaultValue: model.terms },
    {
      name: 'steps',
      type: 'array',
      label: 'How it works',
      labels: { singular: 'Step', plural: 'Steps' },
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

export const WorkingTogether: GlobalConfig = {
  slug: 'working-together',
  label: 'Working together',
  admin: { description: 'Edit the Working together page. Saving updates the live page.' },
  // The shared CMS access rules keep the gated page's content out of the public API.
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page',
          fields: [
            { name: 'title', type: 'text', required: true, defaultValue: DEFAULT_WORKING_TOGETHER.title },
            { name: 'introduction', type: 'textarea', required: true, defaultValue: DEFAULT_WORKING_TOGETHER.introduction },
            { name: 'contactHeading', type: 'text', label: 'Contact heading', required: true, defaultValue: DEFAULT_WORKING_TOGETHER.contactHeading },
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
