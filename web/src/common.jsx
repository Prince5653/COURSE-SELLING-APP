import React, { useEffect, useRef, useState } from 'react'
import { X, Clock3, ChartNoAxesColumnIncreasing, BookOpen, UserRound, Bookmark } from 'lucide-react'

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const response = await fetch('/api/v1/' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('The store is unavailable. Try again shortly.')
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Unable to complete request.')
  return data
}
export const money = (n) =>
  Number(n) ? '$' + Number(n.toFixed(2)).toLocaleString('en-US', { maximumFractionDigits: 2 }) : 'Free'
export const time = (course) => {
  const minutes = course.lessons.reduce((sum, item) => sum + item.minutes, 0)
  return [minutes >= 60 && Math.floor(minutes / 60) + 'h', minutes % 60 && (minutes % 60) + 'm']
    .filter(Boolean)
    .join(' ')
}
export function Cover({ course, ...props }) {
  return (
    <img
      src={course.imageUrl}
      alt=""
      onError={(e) => {
        if (e.currentTarget.getAttribute('src') !== '/art/glass.webp')
          e.currentTarget.src = '/art/glass.webp'
      }}
      {...props}
    />
  )
}
export function Meta({ course, short }) {
  return (
    <div className="meta">
      <span>
        {course.avatar ? <img src={course.avatar} alt="" /> : <UserRound size={17} />}
        {course.instructor || 'Forma Studio'}
      </span>
      {!short && (
        <>
          <i />
          <span>
            <Clock3 />
            {time(course)}
          </span>
          <i />
          <span>
            <ChartNoAxesColumnIncreasing />
            {course.level}
          </span>
        </>
      )}
    </div>
  )
}
export function Modal({ title, close, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={wide ? 'wide' : ''}
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Save({ active, onClick, title }) {
  return (
    <button
      className={'save icon' + (active ? ' active' : '')}
      aria-label={(active ? 'Unsave ' : 'Save ') + title}
      onClick={onClick}
      aria-pressed={active}
    >
      <Bookmark fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Empty({ title, copy, onClick, label = 'Explore courses' }) {
  return (
    <div className="empty">
      <BookOpen size={30} />
      <h3>{title}</h3>
      <p>{copy}</p>
      <button className="dark" onClick={onClick}>
        {label}
      </button>
    </div>
  )
}
export function useList(key) {
  const [list, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || []
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list))
    } catch {}
  }, [key, list])
  return [
    list,
    set,
    (id) => set((old) => (old.includes(id) ? old.filter((i) => i !== id) : [...old, id])),
  ]
}
