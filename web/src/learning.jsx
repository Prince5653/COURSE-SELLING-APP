import React, { useState } from 'react'
import { Check, BookOpen, Lock, Trash2, Play, ShoppingBag, CircleCheck } from 'lucide-react'
import { Cover, Meta, Save, money, Empty } from './common'

export function Detail({ course, owned, saved, save, read, add, inBag }) {
  const next = course.lessons.findIndex((_, i) => !owned?.completed.includes(i))
  return (
    <>
      <Cover course={course} className="banner" />
      <div className="stack padding">
        <div className="row">
          <h2>{course.title}</h2>
          <Save active={saved} onClick={save} title={course.title} />
        </div>
        <Meta course={course} />
        <p>{course.description}</p>
        {owned ? (
          <button className="dark" onClick={() => read(course, Math.max(0, next))}>
            <BookOpen />
            {next < 0 ? 'Review lessons' : next === 0 ? 'Start learning' : 'Continue learning'}
          </button>
        ) : (
          <button className="dark" disabled={!course.lessons.length} onClick={add}>
            <ShoppingBag />
            {!course.lessons.length
              ? 'Coming soon'
              : inBag
                ? 'View bag'
                : 'Add to bag · ' + money(course.price)}
          </button>
        )}
        <h3>Course lessons</h3>
        <div>
          {course.lessons.map((lesson, i) => (
            <button
              className="chapter"
              key={i}
              disabled={!owned && i > 0}
              onClick={() => read(course, i)}
            >
              {owned ? (
                owned.completed.includes(i) ? (
                  <CircleCheck color="#238242" />
                ) : (
                  <BookOpen />
                )
              ) : i === 0 ? (
                <Play />
              ) : (
                <Lock />
              )}
              <span>{lesson.title}</span>
              {!owned && i === 0 && <b>Preview</b>}
              {lesson.minutes} min
            </button>
          ))}
        </div>
        {course.sample && (
          <small>
            Sample workshop with a fictional instructor. Includes guided text lessons and project
            exercises.
          </small>
        )}
      </div>
    </>
  )
}

export function Reader({ course, owned, index, read, view, mark, finish }) {
  const lesson = course.lessons[index]
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const done = owned?.completed.includes(index)
  async function advance() {
    setBusy(true)
    try {
      if (!done) await mark(course._id, [...owned.completed, index])
      if (index + 1 < course.lessons.length) read(course, index + 1)
      else finish()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack padding reader">
      <button className="link" onClick={() => view(course)}>
        {course.title}
      </button>
      <small>
        {!owned ? 'Free lesson preview' : 'Lesson ' + (index + 1) + ' of ' + course.lessons.length} ·{' '}
        {lesson.minutes} min
      </small>
      <h2>{lesson.title}</h2>
      <p>{lesson.body}</p>
      {error && <p role="alert">{error}</p>}
      {owned ? (
        <div className="actions">
          {index > 0 && (
            <button className="outline" onClick={() => read(course, index - 1)}>
              Previous
            </button>
          )}
          <button className="dark" disabled={busy} onClick={advance}>
            <Check />
            {done
              ? 'Continue'
              : index === course.lessons.length - 1
                ? 'Mark complete'
                : 'Complete & continue'}
          </button>
        </div>
      ) : (
        <button className="dark" onClick={() => view(course)}>
          View full course · {money(course.price)}
        </button>
      )}
    </div>
  )
}

export function Bag({ items, remove, checkout, mode, person, browse }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const total = items.reduce((a, c) => a + c.price, 0)
  const demo = total > 0 && mode === 'demo'
  const disabled = total > 0 && mode === 'disabled'
  async function go() {
    setBusy(true)
    try {
      await checkout()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack padding">
      <h2>Your bag</h2>
      {!items.length ? (
        <Empty title="Your bag is empty" copy="Add a workshop to get started." onClick={browse} />
      ) : (
        <>
          {items.map((c) => (
            <div className="item" key={c._id}>
              <Cover course={c} />
              <div>
                <strong>{c.title}</strong>
                <small>{money(c.price)}</small>
              </div>
              <button className="icon" aria-label={'Remove ' + c.title} onClick={() => remove(c._id)}>
                <Trash2 />
              </button>
            </div>
          ))}
          <div className="row">
            <h3>Total</h3>
            <h3>{money(total)}</h3>
          </div>
          {demo && (
            <p className="notice">
              Demo checkout. You’ll get access to the lessons without being charged.
            </p>
          )}
          {disabled && <p>Paid checkout is unavailable. You can still enroll in free courses.</p>}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy || disabled} className="dark" onClick={go}>
            {busy
              ? 'Please wait…'
              : !person
                ? 'Log in to check out'
                : !total
                  ? 'Enroll for free'
                  : demo
                    ? 'Complete demo checkout'
                    : 'Continue to Stripe'}
          </button>
          <button onClick={browse}>Keep exploring</button>
        </>
      )}
    </div>
  )
}
