import React, { useState } from 'react'
import { Button } from '@dsh-tavern/ui'

export default function Save() {
  const [state, set] = useState('保存')
  return (
    <Button
      loading={state === '保存中'}
      variant="primary"
      onClick={() => {
        set('保存中')
        setTimeout(() => set('已保存'), 900)
      }}
    >
      {state}
    </Button>
  )
}
