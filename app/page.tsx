export default function Home() {
  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-base-100 shadow-lg">
        <div className="flex-1">
          <a className="btn btn-ghost text-xl">FanSafe</a>
        </div>
        <div className="flex-none">
          <button className="btn btn-primary">Get Started</button>
        </div>
      </div>

      <div className="hero min-h-[80vh]">
        <div className="hero-content text-center">
          <div className="max-w-md">
            <h1 className="text-5xl font-bold">Welcome to FanSafe</h1>
            <p className="py-6">
              AI-powered safe trading platform for K-pop photocards and merchandise.
              Protect yourself from scams with our advanced fraud detection system.
            </p>
            <button className="btn btn-primary">Browse Listings</button>
          </div>
        </div>
      </div>
    </div>
  );
}
