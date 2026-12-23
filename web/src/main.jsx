import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Search,
  Bookmark,
  ShoppingBag,
  ChevronDown,
  BookOpen,
  LogOut,
  Plus,
  Menu,
  X,
  Pencil,
  Trash2,
} from 'lucide-react'
import { api, Modal, Empty, Cover, useList } from './common'
import { Hero, Topics, Catalog, Card } from './catalog'
import { Detail, Reader, Bag } from './learning'
import { Auth, Editor } from './forms'
import './style.css'

function Logo({ onClick }) {
  return (
    <button className="logo" onClick={onClick} aria-label="Forma home">
      <img src="/forma.svg" alt="" />
      Forma
    </button>
  )
}

function App() {
  const [store, setStore] = useState(null)
  const [failed, setFailed] = useState('')
  const [page, setPage] = useState('explore')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All courses')
  const [modal, show] = useState(null)
  const [menu, open] = useState(null)
  const [saved, , bookmark] = useList('forma:saved')
  const [bag, setBag, toggleBag] = useList('forma:bag')
  const [notice, say] = useState('')
  const search = useRef(null)
  const timer = useRef()
  const { courses = [], purchases = [], person, hosted, checkout, studio = [] } = store || {}
  const isAdmin = person?.role === 'admin'
  const canTeach = (hosted && person) || isAdmin
  const library = purchases.map((p) => p.courseId)
  const ownership = (c) => purchases.find((p) => p.courseId._id === c._id)
  const items = courses.filter((c) => bag.includes(c._id) && !ownership(c))
  const listing =
    page === 'learning'
      ? library
      : page === 'saved'
        ? courses.filter((c) => saved.includes(c._id))
        : courses
  function toast(text) {
    clearTimeout(timer.current)
    say(text)
    timer.current = setTimeout(() => say(''), 4200)
  }
  async function refresh() {
    const [session, list] = await Promise.all([api('user/session'), api('course/preview')])
    const owned = session.person?.role === 'user' ? await api('user/purchases') : { purchases: [] }
    const managed =
      (session.hosted && session.person) || session.person?.role === 'admin'
        ? await api('admin/course/bulk')
        : { courses: [] }
    setStore({ ...session, ...list, ...owned, studio: managed.courses })
    setFailed('')
    return session
  }
  function start() {
    refresh()
      .then((session) => {
        const after = new URLSearchParams(location.search).get('after')
        if (session.hosted && session.person && after) {
          if (after === 'bag') show({ type: 'bag' })
          if (['learning', 'studio'].includes(after)) setPage(after)
          history.replaceState(null, '', location.pathname)
        }
        const returned = new URLSearchParams(location.search).get('checkout')
        if (returned === 'success') {
          setPage('learning')
          toast('Checkout returned. Your lessons appear once payment is confirmed.')
          setTimeout(() => refresh().catch((e) => toast(e.message)), 3000)
        } else if (returned === 'cancel') show({ type: 'bag' })
        if (returned) history.replaceState(null, '', location.pathname)
      })
      .catch((e) => setFailed(e.message))
  }
  useEffect(() => {
    start()
    function key(e) {
      if (e.key === 'Escape') open(null)
      if (e.key === '/' && !document.querySelector('dialog[open]') && e.target !== search.current) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    function outside(e) {
      if (!e.target.closest('.dropdown')) open(null)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('click', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', outside)
    }
  }, [])
  function go(target = 'explore', topic = 'All courses') {
    open(null)
    show(null)
    if (target === 'learning' && isAdmin) target = 'studio'
    if (target === 'learning' && !person) {
      auth('login', 'learning')
      return
    }
    setPage(target)
    setCategory(topic)
    setQuery('')
    window.scrollTo({ top: 0 })
  }
  const home = () => go()
  function auth(start, after = 'explore') {
    show({ type: 'auth', start, after })
    open(null)
  }
  async function login() {
    const session = await refresh()
    if (session.person.role === 'admin') go('studio')
    else if (modal.after === 'bag') show({ type: 'bag' })
    else {
      setPage(modal.after)
      setQuery('')
      setCategory('All courses')
      show(null)
    }
  }
  async function logout() {
    try {
      await api('user/logout', {})
      setStore(null)
      home()
      await refresh()
    } catch (e) {
      setFailed(e.message)
    }
  }
  async function purchase() {
    if (!person) {
      auth('login', 'bag')
      return
    }
    if (isAdmin) throw Error('Log out of the instructor account and sign in as a student to enroll.')
    const result = await api('course/purchase', { courseIds: items.map((c) => c._id) })
    if (result.url) {
      location.assign(result.url)
      return
    }
    await refresh()
    setBag([])
    go('learning')
    toast('You’re enrolled. Choose a course to start learning.')
  }
  async function mark(courseId, completed) {
    await api('user/progress', { courseId, completed }, 'PUT')
    setStore((s) => ({
      ...s,
      purchases: s.purchases.map((p) => (p.courseId._id === courseId ? { ...p, completed } : p)),
    }))
  }
  function view(course) {
    show({ type: 'detail', id: course._id })
  }
  function read(course, index) {
    show({ type: 'reader', id: course._id, index })
  }
  function save(id) {
    bookmark(id)
    toast(saved.includes(id) ? 'Removed from saved courses' : 'Saved on this device')
  }
  function add(id) {
    if (!bag.includes(id)) {
      if (items.length >= 15) {
        toast('You can check out with up to 15 courses.')
        return
      }
      setBag([...items.map((c) => c._id), id])
    }
    show({ type: 'bag' })
  }
  function dropdown(name) {
    open(menu === name ? null : name)
  }
  const owned = purchases.find((p) => p.courseId._id === modal?.id)
  const current = owned?.courseId || courses.find((c) => c._id === modal?.id)
  const close = () => show(null)
  const active = modal?.type
  const learning = isAdmin ? 'Instructor studio' : 'My learning'
  const accountMenu = (
    <div className="popup end">
      <button onClick={() => go('learning')}>
        <BookOpen />
        {learning}
      </button>
      <button onClick={() => go('saved')}>
        <Bookmark />
        Saved courses
      </button>
      {canTeach && !isAdmin && (
        <button onClick={() => go('studio')}>
          <Pencil />
          Instructor studio
        </button>
      )}
      {person ? (
        hosted ? (
          <a href="/signout-with-chatgpt?return_to=%2F" target="_top">
            <LogOut />
            Sign out
          </a>
        ) : (
          <button onClick={logout}>
            <LogOut />
            Log out
          </button>
        )
      ) : (
        <>
          <button onClick={() => auth('login')}>Log in</button>
          <button onClick={() => auth('signup')}>Sign up</button>
          <button onClick={() => auth('instructor')}>Instructor access</button>
        </>
      )}
    </div>
  )
  return (
    <>
      <header>
        <nav className="shell">
          <Logo onClick={home} />
          <div className="dropdown desktop">
            <button
              className="browse"
              onClick={() => dropdown('topics')}
              aria-expanded={menu === 'topics'}
            >
              Explore <ChevronDown size={16} />
            </button>
            {menu === 'topics' && (
              <div className="popup">
                <Topics category={category} choose={(topic) => go('explore', topic)} />
              </div>
            )}
          </div>
          <button className="desktop learn" onClick={() => go('learning')}>
            {learning}
          </button>
          <div className="search">
            <Search />
            <input
              ref={search}
              aria-label="Search courses"
              placeholder="Search courses, instructors…"
              value={query}
              onChange={(e) => {
                setPage('explore')
                setCategory('All courses')
                setQuery(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setQuery('')
              }}
            />
            {query ? (
              <button aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <div className="right">
            <button className="icon" aria-label="Saved courses" onClick={() => go('saved')}>
              <Bookmark fill={page === 'saved' ? 'currentColor' : 'none'} />
            </button>
            <button
              className="icon"
              aria-label={'Shopping bag, ' + items.length + ' courses'}
              onClick={() => show({ type: 'bag' })}
            >
              <ShoppingBag />
              {items.length > 0 && <b>{items.length}</b>}
            </button>
            <div className="divider" />
            {!person && (
              <>
                <button className="login" onClick={() => auth('login')}>
                  Log in
                </button>
                <button className="dark signup" onClick={() => auth('signup')}>
                  Sign up
                </button>
              </>
            )}
            <div className={'dropdown ' + (!person ? 'mobileMenu' : '')}>
              <button
                className={person ? 'user' : 'icon'}
                aria-label="Account menu"
                aria-expanded={menu === 'account'}
                onClick={() => dropdown('account')}
              >
                {person ? (
                  <>
                    <span>{person.name.charAt(0).toUpperCase()}</span>
                    <ChevronDown size={16} />
                  </>
                ) : (
                  <Menu />
                )}
              </button>
              {menu === 'account' && accountMenu}
            </div>
          </div>
        </nav>
      </header>
      <main className="shell">
        {failed ? (
          <Empty title="Unable to load the store" copy={failed} onClick={start} label="Try again" />
        ) : !store ? (
          <div className="loading" role="status">
            Loading courses…
          </div>
        ) : page === 'studio' ? (
          <>
            <div className="row heading">
              <h2>Instructor studio</h2>
              <button className="dark" onClick={() => show({ type: 'editor' })}>
                <Plus />
                New course
              </button>
            </div>
            {hosted && (
              <p className="notice">
                Your hosted workshops are private to this account. You can test the complete learning
                experience here.
              </p>
            )}
            {studio.length ? (
              studio.map((c) => (
                <div className="item studio" key={c._id}>
                  <Cover course={c} />
                  <div>
                    <strong>{c.title}</strong>
                    <small>{c.lessons.length} lessons</small>
                  </div>
                  <button
                    className="icon"
                    aria-label="Edit course"
                    onClick={() => show({ type: 'editor', course: c })}
                  >
                    <Pencil />
                  </button>
                  <button
                    className="icon"
                    aria-label="Archive course"
                    onClick={() => show({ type: 'archive', course: c })}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))
            ) : (
              <Empty
                title="Publish your first workshop"
                copy="Add a cover, a lesson preview and exercises."
                label="Create course"
                onClick={() => show({ type: 'editor' })}
              />
            )}
          </>
        ) : (
          <>
            {page === 'explore' && !query && category === 'All courses' && (
              <Hero courses={courses} view={view} read={read} />
            )}
            <Catalog
              key={page}
              page={page}
              query={query}
              courses={listing}
              category={category}
              setCategory={setCategory}
              reset={home}
              card={(c) => (
                <Card
                  key={c._id}
                  course={c}
                  owned={ownership(c)}
                  view={view}
                  saved={saved.includes(c._id)}
                  save={() => save(c._id)}
                />
              )}
            />
          </>
        )}
      </main>
      <footer className="shell">
        <Logo onClick={home} />
        <small>
          {checkout === 'demo' ? 'Demo store · No real charges' : 'Creative workshops by Forma'}
        </small>
        {canTeach ? (
          <button onClick={() => go('studio')}>Instructor studio</button>
        ) : (
          <button onClick={() => auth('instructor')}>Instructor access</button>
        )}
      </footer>
      {active && (
        <Modal
          key={active + (modal.index ?? '')}
          title={current?.title || active}
          close={close}
          wide={['detail', 'reader', 'editor'].includes(active)}
        >
          {active === 'auth' &&
            (hosted ? (
              <div className="stack padding">
                <img src="/forma.svg" width="36" alt="Forma" />
                <h2>
                  {modal.start === 'instructor'
                    ? 'Instructor studio'
                    : modal.start === 'signup'
                      ? 'Join Forma'
                      : 'Welcome back'}
                </h2>
                <p>
                  Use your ChatGPT account to enroll in workshops, keep your progress and create private
                  practice courses.
                </p>
                <a
                  className="dark"
                  target="_top"
                  href={
                    '/signin-with-chatgpt?return_to=' +
                    encodeURIComponent(
                      '/?after=' + (modal.start === 'instructor' ? 'studio' : modal.after),
                    )
                  }
                >
                  Continue with ChatGPT
                </a>
              </div>
            ) : (
              <Auth start={modal.start} done={login} />
            ))}
          {active === 'detail' && current && (
            <Detail
              course={current}
              owned={owned}
              saved={saved.includes(current._id)}
              save={() => save(current._id)}
              read={read}
              add={() => add(current._id)}
              inBag={bag.includes(current._id)}
            />
          )}
          {active === 'reader' && current && (
            <Reader
              course={current}
              owned={owned}
              read={read}
              view={view}
              mark={mark}
              index={modal.index}
              finish={() => {
                go('learning')
                toast('Lesson progress saved.')
              }}
            />
          )}
          {active === 'bag' && (
            <Bag
              items={items}
              mode={checkout}
              checkout={purchase}
              remove={toggleBag}
              person={person}
              browse={close}
            />
          )}
          {active === 'editor' && (
            <Editor
              course={modal.course}
              done={async () => {
                await refresh()
                close()
                toast('Course saved.')
              }}
            />
          )}
          {active === 'archive' && (
            <div className="padding stack">
              <h2>Archive course?</h2>
              <p>{modal.course.title} will disappear from the store. Existing students keep access.</p>
              <button
                className="dark"
                onClick={async () => {
                  try {
                    await api('admin/course/' + modal.course._id, null, 'DELETE')
                    await refresh()
                    close()
                  } catch (e) {
                    toast(e.message)
                  }
                }}
              >
                Archive course
              </button>
              <button onClick={close}>Cancel</button>
            </div>
          )}
        </Modal>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
