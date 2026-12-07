export const validateLink = (link: string): boolean => {
  return (
    link.trim() !== "" &&
    ["maps.app.goo.gl", "maps.google.com", "g.page", "google.com/maps"].some((domain) => link.includes(domain))
  )
}

export const validatePrice = (price: number): boolean => {
  return price > 0
}

export const validateReporter = (reporter: string): boolean => {
  return reporter.trim() !== ""
}

export const formatDate = (iso: string): string => {
  return new Date(iso).toLocaleString()
}

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}
