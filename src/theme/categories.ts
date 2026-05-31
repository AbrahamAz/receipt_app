import { colors } from './colors';

export const CATEGORIES = {
  grocery:      { iconDesc:'shopping cart',     color: colors.green,  bg: colors.greenDim,  label: 'Groceries'     },
  dining:       { iconDesc:'fork and knife',    color: colors.orange, bg: colors.orangeDim, label: 'Dining'        },
  transport:    { iconDesc:'car side view',     color: colors.blue,   bg: colors.blueDim,   label: 'Transport'     },
  health:       { iconDesc:'medical cross',     color: colors.red,    bg: colors.redDim,    label: 'Health'        },
  entertainment:{ iconDesc:'film clapperboard', color: colors.purple, bg: colors.purpleDim, label: 'Entertainment' },
  shopping:     { iconDesc:'shopping bag',      color: colors.yellow, bg: colors.yellowDim, label: 'Shopping'      },
  utilities:    { iconDesc:'lightning bolt',    color: colors.teal,   bg: colors.tealDim,   label: 'Utilities'     },
  other:        { iconDesc:'receipt paper',     color: colors.textSub,bg: colors.border,    label: 'Other'         },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
