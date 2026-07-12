import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./components/Home.jsx";
import CaseStudy from "./components/CaseStudy.jsx";
import About from "./components/About.jsx";
import Playground from "./components/Playground.jsx";
import IntroAnimation from "./components/IntroAnimation.jsx";
import MotionController from "./components/MotionController.jsx";
import Lightbox from "./components/Lightbox.jsx";
import { caseStudies } from "./data/siteContent.js";
import { parseRoute, routes } from "./utils/router.js";

export default function App() {
  const [route, setRoute] = useState(parseRoute);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute());
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const currentCase = useMemo(() => {
    return caseStudies.find((project) => project.slug === route.slug) || caseStudies[0];
  }, [route.slug]);

  return (
    <>
      <IntroAnimation />
      <MotionController routeKey={`${route.page}-${route.slug || ""}`} />
      <Header />
      <main id="main">
        {route.page === routes.case && <CaseStudy project={currentCase} />}
        {route.page === routes.about && <About />}
        {route.page === routes.playground && <Playground />}
        {(route.page === routes.home || !Object.values(routes).includes(route.page)) && <Home />}
      </main>
      <Footer />
      <Lightbox />
    </>
  );
}
