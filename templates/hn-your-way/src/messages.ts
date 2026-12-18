export type Request = {type: 'status'} | {type: 'reveal'; revealed: boolean}

export type Status = {hidden: number; revealed: boolean}
