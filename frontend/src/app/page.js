import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import HomeRender from "@/components/homepage/HomeRender";


export default function Home() {
  return (
    <>
      <main className="webpage" suppressHydrationWarning={true}>
        <BackToTop />
        <Header />
        <HomeRender />
        <Footer />
      </main>
    </>
  );
}
