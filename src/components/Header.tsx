export default function Header() {
  return (
    <header className="border-b border-zinc-800 px-6 py-4">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            ContractLens
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            AI-powered smart contract security analyzer
          </p>
        </div>
      </div>
    </header>
  );
}
