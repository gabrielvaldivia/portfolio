import type { CollectionConfig } from 'payload'

export const Clients: CollectionConfig = {
  slug: 'clients',
  admin: {
    pagination: { defaultLimit: 100 },
    group: 'Collections',
    useAsTitle: 'name',
    defaultColumns: ['name', 'tags', 'active', 'website'],
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Clients with a logo take turns in Info on the valdivia.works Home.' } },
    { name: 'website', type: 'text' },
    { name: 'description', type: 'textarea' },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: {
        description: 'Used to filter clients on the public Clients page. Press Enter to add each tag.',
        components: { Field: './components/admin/TagsField#TagsField' },
      },
    },
    { name: 'details', type: 'textarea', admin: { description: 'Longer description used as context for the AI chat. Not shown on the site.' } },
    { name: 'active', type: 'checkbox', defaultValue: false, label: 'Active Client', admin: { description: 'Tells the chat this is a current client. Not shown on the site.' } },
    {
      type: 'collapsible',
      label: 'Work',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'projects',
          label: ' ',
          type: 'join',
          collection: 'projects',
          on: 'client',
        },
      ],
    },
  ],
}
