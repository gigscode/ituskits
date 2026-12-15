export const ASK_MAX_LENGTH = 2000
export const ASK_MIN_LENGTH = 15

export const askTopicOptions = [
  { value: 'worry-and-anxiety', label: 'Worry and anxiety' },
  { value: 'failure-and-starting-over', label: 'Failure and starting over' },
  { value: 'faith-and-god', label: 'Faith and God' },
  { value: 'family-and-relationships', label: 'Family and relationships' },
  { value: 'money-and-work', label: 'Money and work' },
  { value: 'something-else', label: 'Something else' },
] as const

export const nigerianHelplines = [
  {
    name: 'National Emergency (Nigeria)',
    details: '112 (toll-free, 24/7) | Lagos State Emergency: 767',
  },
  {
    name: 'SURPIN (Suicide Research and Prevention Initiative)',
    details: '0800 078 7746 (toll-free, 24/7) | 0908 021 7555 | 0903 440 0009',
  },
  {
    name: 'MANI (Mentally Aware Nigeria Initiative)',
    details: '0809 111 6264 | 0811 168 0686 | WhatsApp: 0916 841 7413',
  },
  {
    name: 'Safe Place Nigeria (She Writes Woman)',
    details: '0800 800 2000 (toll-free, 24/7)',
  },
  {
    name: 'Lagos Lifeline',
    details: '0700 000 6463 (toll-free) | 0201 410 6463',
  },
] as const
