export const

  HumanThings = {

    General: [
      "Made",
      "Created",
      "Designed",
    ],

    Software: [
      "Developed",
      "Programmed",
    ],

    Visual: [
      "Illustrated",
      "Sketched",
    ],

    Writing: [
      "Written",
    ],

  } as const

, HumanThingsAll = Object.values(HumanThings).flatMap(n => [... n])

;
