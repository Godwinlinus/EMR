import { useAuthStorageSync } from "@/hooks/useAuthStorageSync";

function App() {
  useAuthStorageSync();
  
  return (
    <>
      <section>
        <div>
          <h1>EMR</h1>
        </div>
      </section>
    </>
  )
}

export default App
