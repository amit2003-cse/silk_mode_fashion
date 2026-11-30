import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ProductLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0]">
      <AnnouncementBar />
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Breadcrumb Skeleton */}
        <div className="h-4 w-48 bg-stone-200/80 rounded animate-pulse mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Image Gallery Skeleton */}
          <div className="lg:col-span-7 space-y-3">
            <div className="aspect-[3/4] w-full rounded-2xl bg-stone-200/80 animate-pulse" />
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-stone-200/70 animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Right Product Info Skeleton */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex justify-between">
              <div className="h-5 w-24 bg-stone-200/80 rounded-full animate-pulse" />
              <div className="h-5 w-20 bg-stone-200/70 rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-7 w-full bg-stone-200/80 rounded animate-pulse" />
              <div className="h-7 w-3/4 bg-stone-200/80 rounded animate-pulse" />
            </div>
            <div className="h-8 w-40 bg-stone-200/80 rounded animate-pulse" />
            <div className="flex gap-2 pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-stone-200/80 animate-pulse"
                />
              ))}
            </div>
            <div className="h-24 w-full bg-stone-200/60 rounded-xl animate-pulse" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-12 rounded-xl bg-stone-300/70 animate-pulse" />
              <div className="h-12 rounded-xl bg-stone-200/80 animate-pulse" />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
