import React, { useState } from 'react'
import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import { api } from './common'
import { categories, levels } from '../options'

export function Auth({ start, done }) {
  const [create, setCreate] = useState(start === 'signup')
  const [instructor, setInstructor] = useState(start === 'instructor')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api(
        (instructor ? 'admin' : 'user') + (create ? '/signup' : '/signin'),
        Object.fromEntries(new FormData(event.target)),
      )
      await done()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="stack padding">
      <img src="/forma.svg" width="36" alt="Forma" />
      <h2>{instructor ? 'Instructor access' : create ? 'Create your account' : 'Welcome back'}</h2>
      {create && (
        <div className="pair">
          <label>
            First name
            <input name="firstName" autoComplete="given-name" maxLength={60} required />
          </label>
          <label>
            Last name
            <input name="lastName" autoComplete="family-name" maxLength={60} required />
          </label>
        </div>
      )}
      <label>
        Email
        <input type="email" name="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input
          type="password"
          placeholder={create ? 'At least 8 characters' : ''}
          name="password"
          minLength={create ? 8 : 1}
          maxLength={128}
          autoComplete={create ? 'new-password' : 'current-password'}
          required
        />
      </label>
      {instructor && create && (
        <label>
          Instructor invite code
          <input name="invite" type="password" required />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="dark">
        {busy ? 'Please wait…' : create ? 'Sign up' : 'Log in'}
      </button>
      <button
        type="button"
        className="link"
        onClick={() => {
          setCreate(!create)
          setError('')
        }}
      >
        {create ? 'Already registered? Log in' : 'New to Forma? Sign up'}
      </button>
      <button
        type="button"
        className="link muted"
        onClick={() => {
          setInstructor(!instructor)
          setError('')
        }}
      >
        {instructor ? 'Student access' : 'Instructor access'}
      </button>
    </form>
  )
}

const blank = () => ({ title: '', minutes: 15, body: '' })
export function Editor({ course, done }) {
  const [lessons, setLessons] = useState(course?.lessons || [blank(), blank()])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function change(index, key, value) {
    setLessons(lessons.map((l, i) => (i === index ? { ...l, [key]: value } : l)))
  }
  async function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    try {
      await api(
        'admin/course' + (course ? '/' + course._id : ''),
        { ...body, price: Number(body.price), lessons },
        course ? 'PUT' : 'POST',
      )
      await done()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="stack padding" onSubmit={submit}>
      <h2>{course ? 'Edit course' : 'New course'}</h2>
      <label>
        Course title
        <input name="title" defaultValue={course?.title} required maxLength={90} />
      </label>
      <label>
        Description
        <textarea name="description" defaultValue={course?.description} required maxLength={2000} />
      </label>
      <label>
        Cover image URL
        <input
          name="imageUrl"
          type="url"
          placeholder="https://…"
          defaultValue={course?.imageUrl}
          required
        />
      </label>
      <div className="pair">
        <label>
          Category
          <Select name="category" defaultValue={course?.category} items={categories} />
        </label>
        <label>
          Level
          <Select name="level" defaultValue={course?.level} items={levels} />
        </label>
      </div>
      <label>
        Price in USD (0 for free)
        <input
          name="price"
          type="number"
          min="0"
          max="10000"
          step=".01"
          defaultValue={course?.price}
          required
        />
      </label>
      {lessons.map((lesson, i) => (
        <section key={i} className="stack lessonForm">
          <div className="row">
            <strong>
              Lesson {i + 1}
              {i === 0 ? ' · Public preview' : ''}
            </strong>
            {lessons.length > 2 && (
              <button
                type="button"
                className="icon"
                aria-label="Remove lesson"
                onClick={() => setLessons(lessons.filter((_, j) => j !== i))}
              >
                <Trash2 />
              </button>
            )}
          </div>
          <div className="pair">
            <label>
              Title
              <input
                required
                maxLength={100}
                value={lesson.title}
                onChange={(e) => change(i, 'title', e.target.value)}
              />
            </label>
            <label>
              Minutes
              <input
                type="number"
                min="1"
                max="600"
                required
                value={lesson.minutes}
                onChange={(e) => change(i, 'minutes', Number(e.target.value))}
              />
            </label>
          </div>
          <label>
            Lesson text
            <textarea
              required
              maxLength={12000}
              value={lesson.body}
              onChange={(e) => change(i, 'body', e.target.value)}
            />
          </label>
        </section>
      ))}
      {lessons.length < 40 && (
        <button type="button" className="outline" onClick={() => setLessons([...lessons, blank()])}>
          <Plus /> Add lesson
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="dark">
        {busy ? 'Saving…' : course ? 'Save changes' : 'Publish course'}
      </button>
    </form>
  )
}

export function Select({ items, ...props }) {
  return (
    <span className="select">
      <select {...props}>
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <ChevronDown size={16} />
    </span>
  )
}
