import Footer from "@/components/Footer";
import HeroCopy from "@/components/HeroCopy";
import LocationsSection from "@/components/LocationsSection";
import MenuSection from "@/components/MenuSection";
import Newsletter from "@/components/Newsletter";
import Navbar from "@/components/Navbar";
import RevealObserver from "@/components/RevealObserver";
import ReviewsSection from "@/components/ReviewsSection";
import RoasterySection from "@/components/RoasterySection";
import StorySection from "@/components/StorySection";
import VideoHero from "@/components/VideoHero";
import CartDrawer from "@/components/cart/CartDrawer";
import { getBeans, getLocations, getMenuItems } from "@/lib/server/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [menu, beans, locations] = await Promise.all([
    getMenuItems(),
    getBeans(),
    getLocations(),
  ]);

  return (
    <>
      <Navbar />
      <RevealObserver />

      <VideoHero
        prelude={
          <>
            <span>Aurelia Roast · Est. 2014</span>
            <i />
          </>
        }
      >
        <HeroCopy />
      </VideoHero>

      <main>
        <StorySection />
        <MenuSection items={menu} />
        <RoasterySection beans={beans} />
        <ReviewsSection />
        <LocationsSection locations={locations} />
        <Newsletter />
      </main>

      <Footer locations={locations} />
      <CartDrawer locations={locations} />
    </>
  );
}
