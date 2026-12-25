import React from 'react'
import DefaultSearchBar from 'dumi/theme-default/slots/SearchBar'

export default function SearchBar() {
  return (
    <div
      className="dsh-search-wrap"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('a')) e.stopPropagation()
      }}
    >
      <DefaultSearchBar />
    </div>
  )
}
