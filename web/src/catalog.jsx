import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  SlidersHorizontal,
  Play,
  Grid2X2,
  PenTool,
  Camera,
  Box,
  PencilRuler,
  CodeXml,
  Megaphone,
  Check,
} from 'lucide-react'
import { Cover, Meta, Save, Empty, Modal, money, time } from './common'
import { Select } from './forms'
import { categories, levels } from '../options'
const icons = [Grid2X2, PenTool, Camera, Box, PencilRuler, CodeXml, Megaphone]
const topics = ['All courses', ...categories]
export function Topics({ category, choose }) {
  return topics.map((topic, i) => {
    const Icon = icons[i]
    return (
      <button key={topic} aria-pressed={topic === category} onClick={() => choose(topic)}>
        <Icon />
        {topic}
      </button>
    )
  })
}
export function Hero({ courses, view, read }) {
  const [index, set] = useState(0)
  const picks = [0, 2, 4]
    .map((n) => courses.find((c) => c.sample && c._id.endsWith(String(n))))
    .filter(Boolean)
  if (!picks.length) picks.push(...courses.slice(0, 3))
  if (!picks.length) return null
  const course = picks[index % picks.length]
  const slide = (n) => set((index + n + picks.length) % picks.length)
  const titles = [
    <>
      3D Illustration
      <br />
      in Blender
    </>,
    <>
      Cinematic Portrait
      <br />
      Photography
    </>,
    <>
      Brand Identity
      <br />& Typography
    </>,
  ]
  return (
    <section
      className={'hero slide' + index}
      aria-label="Featured courses"
      aria-roledescription="carousel"
    >
      <div className="heroArt" key={course.imageUrl}>
        <Cover course={course} fetchPriority="high" />
      </div>
      <div className="heroContent" key={course._id} aria-live="polite">
        <div className="eyebrow">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d="M12 1V23"
                stroke="currentColor"
                strokeWidth="3.1"
                transform={'rotate(' + i * 30 + ' 12 12)'}
              />
            ))}
          </svg>
          Featured course
        </div>
        <h1>{course.sample ? titles[index] : course.title}</h1>
        <Meta course={course} />
        <div className="heroActions">
          <button className="dark" onClick={() => view(course)}>
            View course
          </button>
          {course.lessons.length > 0 && (
            <button className="preview" onClick={() => read(course, 0)}>
              <span>
                <Play fill="currentColor" />
              </span>
              Preview lesson
            </button>
          )}
        </div>
      </div>
      {picks.length > 1 && (
        <div className="carousel">
          <button className="icon" aria-label="Previous course" onClick={() => slide(-1)}>
            <ChevronLeft />
          </button>
          <button className="icon" aria-label="Next course" onClick={() => slide(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}
export function Card({ course, owned, view, saved, save }) {
  const complete = owned?.completed.filter((n) => n < course.lessons.length).length || 0
  return (
    <article>
      <div className="thumbnail">
        <Cover course={course} loading="lazy" />
        <Save active={saved} onClick={save} title={course.title} />
        {course.lessons.length > 0 && (
          <span className="duration">
            <Clock3 />
            {time(course)}
          </span>
        )}
      </div>
      <div className="cardText">
        <h3>
          <button onClick={() => view(course)}>{course.title}</button>
        </h3>
        {!owned && <strong>{money(course.price)}</strong>}
      </div>
      <Meta course={course} short />
      {owned && (
        <div className="progress">
          <progress max={course.lessons.length || 1} value={complete} />
          <span>
            {complete}/{course.lessons.length} lessons
          </span>
        </div>
      )}
    </article>
  )
}
const defaults = { level: 'All levels', cost: 'Any price', duration: 'Any duration' }
export function Catalog({ page, courses, category, setCategory, reset, query, card }) {
  const [sort, setSort] = useState('Recommended')
  const [filters, setFilters] = useState(defaults)
  const [filtering, setFiltering] = useState(false)
  const active = Object.keys(defaults).filter((k) => defaults[k] !== filters[k]).length
  const ordered =
    page === 'explore'
      ? courses.toSorted(
          (a, b) => Number(a.imageUrl === '/art/glass.webp') - Number(b.imageUrl === '/art/glass.webp'),
        )
      : courses
  const visible = ordered.filter((c) => {
    const duration = c.lessons.reduce((a, l) => a + l.minutes, 0)
    return (
      (!query ||
        [c.category, c.title, c.instructor, c.description]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase().trim())) &&
      (category === topics[0] || category === c.category) &&
      (filters.level === defaults.level || filters.level === c.level) &&
      (filters.cost === defaults.cost || (filters.cost === 'Free' ? c.price === 0 : c.price > 0)) &&
      (filters.duration === defaults.duration ||
        (filters.duration === 'Up to 1 hour' ? duration <= 60 : duration > 60))
    )
  })
  if (sort === 'Price: low to high') visible.sort((a, b) => a.price - b.price)
  if (sort === 'Price: high to low') visible.sort((a, b) => b.price - a.price)
  if (sort === 'Title: A to Z') visible.sort((a, b) => a.title.localeCompare(b.title))
  function clear() {
    setFilters(defaults)
    reset()
  }
  const titles = {
    explore: query ? 'Search results' : 'Explore courses',
    learning: 'My learning',
    saved: 'Saved courses',
  }
  return (
    <section id="courses">
      <div className="row heading">
        <h2>{titles[page]}</h2>
        <div className="tools">
          <button className="outline" onClick={() => setFiltering(true)}>
            <SlidersHorizontal />
            Filters{active > 0 ? ' (' + active + ')' : ''}
          </button>
          <Select
            items={['Recommended', 'Price: low to high', 'Price: high to low', 'Title: A to Z']}
            aria-label="Sort courses"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          />
        </div>
      </div>
      <div className="topics">
        <Topics category={category} choose={setCategory} />
      </div>
      {filtering && (
        <Modal title="Filter courses" close={() => setFiltering(false)}>
          <form
            className="stack padding"
            onSubmit={(e) => {
              e.preventDefault()
              setFilters(Object.fromEntries(new FormData(e.target)))
              setFiltering(false)
            }}
          >
            <h2>Filter courses</h2>
            <label className="mobileSort">
              Sort by
              <Select
                items={['Recommended', 'Price: low to high', 'Price: high to low', 'Title: A to Z']}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              />
            </label>
            <label>
              Experience
              <Select name="level" defaultValue={filters.level} items={[defaults.level, ...levels]} />
            </label>
            <label>
              Price
              <Select name="cost" defaultValue={filters.cost} items={[defaults.cost, 'Free', 'Paid']} />
            </label>
            <label>
              Duration
              <Select
                name="duration"
                defaultValue={filters.duration}
                items={[defaults.duration, 'Up to 1 hour', 'Over 1 hour']}
              />
            </label>
            <button className="dark">
              <Check />
              Apply filters
            </button>
            <button
              type="button"
              onClick={() => {
                setFilters(defaults)
                setFiltering(false)
              }}
            >
              Reset filters
            </button>
          </form>
        </Modal>
      )}
      {visible.length ? (
        <div className="grid">{visible.map(card)}</div>
      ) : !courses.length && page !== 'explore' ? (
        <Empty
          title={page === 'saved' ? 'Save your next project' : 'Your first lesson awaits'}
          copy={
            page === 'saved'
              ? 'Use the bookmark on a course to save it here on this device.'
              : 'Enroll in a course to start tracking your progress.'
          }
          onClick={clear}
        />
      ) : (
        <Empty
          title="No courses found"
          copy="Try another keyword or clear your filters."
          onClick={clear}
          label="Clear search and filters"
        />
      )}
    </section>
  )
}
