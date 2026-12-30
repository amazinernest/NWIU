import { lazy, Suspense, useEffect, useRef } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Loading } from './components/Bits';
import { data } from './lib/data';
import Home from './pages/Home';
import { About, VisionMission, Convener } from './pages/Movement';
import { Campaigns, Pledge } from './pages/Campaigns';
import { StandWithUs } from './pages/StandWithUs';
import { HiddenImpact } from './pages/HiddenImpact';
import { RiseRecoverThrive } from './pages/RiseRecoverThrive';
import { BeautifulFaces, StoryPage } from './pages/Faces';
import { ShareStory, StoryGuidelines } from './pages/ShareStory';
import { Education, SchoolPartnerships, Resources } from './pages/Education';
import { GetInvolved, Volunteer, Ambassador, Partner } from './pages/Involved';
import { Music } from './pages/Music';
import { Events, EventPage } from './pages/Events';
import { News, ArticlePage } from './pages/News';
import { Support } from './pages/Support';
import { Contact } from './pages/Contact';
import { Privacy, Terms, Safeguarding, Accessibility } from './pages/Legal';
import { Unsubscribe, NewsletterPage, NewsletterConfirm } from "./pages/Unsubscribe";
import { NotFound } from './pages/NotFound';
import Fitness from './pages/Fitness';
import { FacesOfTheMovement, FaceProfile, YoungVoices, GlobalWall } from './pages/FacesMovement';

const Admin = lazy(() => import('./pages/admin/Admin'));

function Layout() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => { data.track('view', pathname); }, [pathname]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    // Move focus to the new page's heading so screen-reader users hear where they are.
    const h = document.getElementById('page-title') ?? document.querySelector<HTMLElement>('main h1');
    if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }, [pathname]);
  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<div className="wrap section"><Loading label="Opening the dashboard" /></div>}><Admin /></Suspense>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="our-movement" element={<About />} />
        <Route path="our-movement/vision-and-mission" element={<VisionMission />} />
        <Route path="our-movement/convener" element={<Convener />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="campaigns/pledge" element={<Pledge />} />
        <Route path="stand-with-us" element={<StandWithUs />} />
        <Route path="beautiful-faces" element={<BeautifulFaces />} />
        <Route path="beautiful-faces/:slug" element={<StoryPage />} />
        <Route path="faces-of-the-movement" element={<FacesOfTheMovement />} />
        <Route path="faces-of-the-movement/wall" element={<GlobalWall />} />
        <Route path="faces-of-the-movement/:id" element={<FaceProfile />} />
        <Route path="young-voices" element={<YoungVoices />} />
        <Route path="share-your-story" element={<ShareStory />} />
        <Route path="share-your-story/guidelines" element={<StoryGuidelines />} />
        <Route path="education" element={<Education />} />
        <Route path="education/school-partnerships" element={<SchoolPartnerships />} />
        <Route path="education/hidden-impact" element={<HiddenImpact />} />
        <Route path="resources" element={<Resources />} />
        <Route path="fit-and-wellness" element={<Fitness />} />
        <Route path="get-involved" element={<GetInvolved />} />
        <Route path="get-involved/volunteer" element={<Volunteer />} />
        <Route path="get-involved/ambassador" element={<Ambassador />} />
        <Route path="get-involved/partner" element={<Partner />} />
        <Route path="get-involved/rise-recover-thrive" element={<RiseRecoverThrive />} />
        <Route path="music" element={<Music />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:slug" element={<EventPage />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<ArticlePage />} />
        <Route path="support-us" element={<Support />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="safeguarding" element={<Safeguarding />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="newsletter" element={<NewsletterPage />} />
        <Route path="newsletter/unsubscribe" element={<Unsubscribe />} />
        <Route path="newsletter/confirm" element={<NewsletterConfirm />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
