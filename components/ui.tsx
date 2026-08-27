'use client';
import {ButtonHTMLAttributes,PropsWithChildren} from 'react';
import {cn} from '@/lib/utils';
export function Button({className,children,...p}:PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>){return <button className={cn('inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40',className)} {...p}>{children}</button>}
export function Badge({children}:{children:React.ReactNode}){return <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1 text-[10px] font-bold tracking-[.16em] text-white/70">{children}</span>}
