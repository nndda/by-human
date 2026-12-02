export const

  HumanThings = {

    General: [
      "Made",
      "Created",
    ],

    Software: [
      "Developed",
    ],

    Visual: [
      "Illustrated",
    ],

    Writing: [
      "Written",
    ],

  } as const

, HumanThingsAll = Object.values(HumanThings).flatMap(n => [... n])

;
