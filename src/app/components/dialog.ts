import type {MouseEvent} from 'react';

export function closeOnDialogBackdrop(event: MouseEvent<HTMLDialogElement>) {
    const dialog = event.currentTarget;
    if (event.target !== dialog) return;
    const {left, top, right, bottom} = dialog.getBoundingClientRect();
    const {clientX, clientY} = event;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) dialog.close();
}
