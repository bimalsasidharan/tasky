import { Inter } from "next/font/google";
import "./globals.css";
import StoreProvider from "./StoreProvider";
import { Toaster } from "react-hot-toast";
import Script from "next/script";
import DynamicTitle from "@/components/DynamicTitle";
import Myapp from "./Myapp";
const inter = Inter({ subsets: ["latin"] });
let google_key = process.env.NEXT_PUBLIC_GOOGLE_KEY;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        {/* <title>Tasky</title> */}
        <link
          rel="apple-touch-icon"
          sizes="57x57"
          href={`/assets/img/favicon/apple-icon-57x57.png`}
        ></link>
        <link
          rel="apple-touch-icon"
          sizes="60x60"
          href={`/assets/img/favicon/apple-icon-60x60.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="72x72"
          href={`/assets/img/favicon/apple-icon-72x72.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="76x76"
          href={`/assets/img/favicon/apple-icon-76x76.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="114x114"
          href={`/assets/img/favicon/apple-icon-114x114.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="120x120"
          href={`/assets/img/favicon/apple-icon-120x120.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="144x144"
          href={`/assets/img/favicon/apple-icon-144x144.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="152x152"
          href={`/assets/img/favicon/apple-icon-152x152.png`}
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={`/assets/img/favicon/apple-icon-180x180.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href={`/assets/img/favicon/android-icon-192x192.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href={`/assets/img/favicon/favicon-32x32.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="96x96"
          href={`/assets/img/favicon/favicon-96x96.png`}
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href={`/assets/img/favicon/favicon-16x16.png`}
        />
        <link rel="manifest" href="assets/img/favicon/manifest.json" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta
          name="msapplication-TileImage"
          content="assets/img/favicon/ms-icon-144x144.png"
        />
        <meta name="theme-color" content="#ffffff" />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin={true}
        />

        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,100..900;1,100..900&family=Poppins:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />

        <link rel="stylesheet" href={`/assets/css/bootstrap.min.css`} />
        <link rel="stylesheet" href={`/assets/css/font-awesome.css`} />
        <link rel="stylesheet" href={`/assets/css/swiper-bundle.min.css`} />
        <link rel="stylesheet" href={`/assets/css/style.css`} />
        <link rel="stylesheet" href={`/assets/css/rtl.css`} />
        <link rel="stylesheet" href={`/assets/css/responsive.css`} />
        <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.7.0/jquery.min.js"></script>
        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js">
          {" "}
        </Script>

        <script src={`/assets/js/jquery.matchHeight-min.js`}></script>
        <script
          src={`/assets/js/jquery.mCustomScrollbar.concat.min.js`}
        ></script>
        <script src={`/assets/js/swiper-bundle.min.js`}></script>
        <script src={`/assets/js/popper.min.js`}></script>

        <script
          src={`/assets/js/jquery.mCustomScrollbar.concat.min.js`}
        ></script>
        <script src={`/assets/js/theia-sticky-sidebar.js`}></script>
        <script src={`/assets/js/script.js`}></script>
        <script
          src={`https://maps.googleapis.com/maps/api/js?key=${google_key}&libraries=places`}
        ></script>
      </head>
      <body className={inter.className}>
        <StoreProvider>
        <DynamicTitle />
          <Myapp children={children} />
        </StoreProvider>

        <Toaster
          position="top-center"
          reverseOrder={false}
          gutter={8}
          containerClassName=""
          containerStyle={{}}
          toastOptions={{
            className: "",
            duration: 5000,
            style: {
              background: "#363636",
              color: "#fff",
            },

            success: {
              duration: 3000,
              theme: {
                primary: "green",
                secondary: "black",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
