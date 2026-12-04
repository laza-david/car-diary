type PlaceholderPageProps = {
  title: string
  description: string
}

export default function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <div className="mt-6 rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
        <p className="text-neutral-500 dark:text-neutral-400">{description}</p>
      </div>
    </div>
  )
}
