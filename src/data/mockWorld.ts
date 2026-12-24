import { MEADOW_SCENERY } from './meadowScenery'
import { PLAYER_REST } from './player'
import type { WorldPreview } from './types'

export const mockWorld: WorldPreview = {
  name: 'Our Kindness Meadow',
  seeds: 0,
  path: {
    baseline: 0.08,
    vibrancy: 0,
    reveal: 1,
  },
  friends: [
    {
      id: 'maple',
      name: 'Maple',
      status: 'Resting by the blossom tree',
      pose: 'rest',
      characterKey: 'maple',
      x: 692,
      y: 678,
      notes: [
        {
          id: 'm1',
          text: 'Baked cookies for a friend who was feeling down.',
          when: '2d ago',
        },
        {
          id: 'm2',
          text: 'Helped a classmate understand a tricky topic.',
          when: '4d ago',
        },
        {
          id: 'm3',
          text: 'Left a kind note for our team.',
          when: '6d ago',
        },
      ],
    },
    {
      id: 'rio',
      name: 'Rio',
      status: 'Standing by the path',
      pose: 'idle',
      characterKey: 'rio',
      x: PLAYER_REST.x,
      y: PLAYER_REST.y,
      notes: [
        {
          id: 'r1',
          text: 'Watered the plants while a friend was away.',
          when: '5h ago',
        },
      ],
    },
    {
      id: 'luna',
      name: 'Luna',
      status: 'Stopped by yesterday',
      pose: 'idle',
      characterKey: 'luna',
      x: 978,
      y: 612,
      notes: [
        {
          id: 'l1',
          text: 'Listened patiently while a friend talked things through.',
          when: '1d ago',
        },
      ],
    },
  ],
  decorations: MEADOW_SCENERY,
}
