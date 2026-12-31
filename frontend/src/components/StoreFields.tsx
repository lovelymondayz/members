export interface StoreValues {
  name: string
  address: string
  phone: string
  card_color_hex: string
}

interface StoreFieldsProps {
  values: StoreValues
  onChange: (values: StoreValues) => void
  nameRequired?: boolean
  nameHint?: string
}

/** Store details, shared by the store editor and the new admin form. */
export default function StoreFields({ values, onChange, nameRequired = false, nameHint }: StoreFieldsProps) {
  const set = (key: keyof StoreValues) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...values, [key]: e.target.value })
  return (
    <>
      <div>
        <label htmlFor="store-name" className="mb-1 block text-sm font-semibold">Store name{nameRequired ? '' : ' (optional)'}</label>
        <input id="store-name" type="text" value={values.name} onChange={set('name')} className="field" required={nameRequired} aria-describedby={nameHint ? 'store-name-hint' : undefined} />
        {nameHint && <p id="store-name-hint" className="mt-1 text-sm text-text-muted">{nameHint}</p>}
      </div>
      <div>
        <label htmlFor="store-address" className="mb-1 block text-sm font-semibold">Address (optional)</label>
        <input id="store-address" type="text" value={values.address} onChange={set('address')} className="field" />
      </div>
      <div>
        <label htmlFor="store-phone" className="mb-1 block text-sm font-semibold">Phone (optional)</label>
        <input id="store-phone" type="tel" value={values.phone} onChange={set('phone')} className="field" />
      </div>
      <div>
        <label htmlFor="store-color" className="mb-1 block text-sm font-semibold">Card colour</label>
        <input id="store-color" type="color" value={values.card_color_hex} onChange={set('card_color_hex')} className="field h-11 cursor-pointer p-1" />
      </div>
    </>
  )
}
