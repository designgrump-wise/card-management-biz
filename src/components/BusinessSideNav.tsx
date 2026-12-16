import { useEffect, useId, useState } from 'react'
import { IconButton, Link } from '@transferwise/components'
import { ChevronDown } from '@transferwise/icons'
import type { NavItem } from '../data/nav'
import { useLanguage } from '../context/Language'
import './BusinessSideNav.css'

export function BusinessSideNav({
  items,
  activeItem,
  onSelect,
}: {
  items: NavItem[]
  activeItem: string
  onSelect: (label: string) => void
}) {
  const { t } = useLanguage()
  const submenuPrefix = useId()
  const [expandedMenus, setExpandedMenus] = useState(
    () => new Set(items.filter((item) => item.defaultExpanded).map((item) => item.label)),
  )
  const selected =
    activeItem === 'Subscription cards'
      ? 'Cards'
      : activeItem === 'Payments'
        ? 'Pay someone'
        : activeItem === 'Recipients'
          ? 'Get paid'
          : activeItem

  useEffect(() => {
    setExpandedMenus((previous) => {
      const next = new Set(previous)
      items.forEach((item) => {
        if (
          item.children &&
          (selected === item.label ||
            item.children.some((child) => (child.targetLabel ?? child.label) === selected))
        ) {
          next.add(item.label)
        }
      })
      return next
    })
  }, [items, selected])

  const toggleSubmenu = (label: string) => {
    setExpandedMenus((previous) => {
      const next = new Set(previous)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  const renderItem = (item: NavItem) => {
    const isExpanded = expandedMenus.has(item.label)
    const submenuId = `${submenuPrefix}-${item.translationKey}`

    return (
      <li key={item.label}>
        <div className="relative">
          <Link
            className={`business-nav__link wds-text-nav${item.children ? ' pr-[var(--size-48)]!' : ''}${selected === item.label ? ' business-nav__link--active' : ''}`}
            href={item.href}
            aria-current={selected === item.label ? 'page' : undefined}
            aria-expanded={item.children && item.selectOnParent === false ? isExpanded : undefined}
            aria-controls={item.children && item.selectOnParent === false ? submenuId : undefined}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return
              event.preventDefault()
              if (item.children && item.selectOnParent === false) {
                toggleSubmenu(item.label)
                return
              }
              onSelect(item.label)
            }}
          >
            <span className="business-nav__icon [&_svg]:size-[18px]" aria-hidden="true">
              {item.icon}
            </span>
            <span>{t(item.translationKey)}</span>
          </Link>
          {item.children && (
            <span className="absolute inset-y-0 right-[var(--size-8)] flex items-center justify-center">
              <IconButton
                size={24}
                priority="minimal"
                aria-label={t('sideNav.toggleSubMenu', { label: t(item.translationKey) })}
                aria-expanded={isExpanded}
                aria-controls={submenuId}
                onClick={() => toggleSubmenu(item.label)}
              >
                <span className={`chevron-icon${isExpanded ? ' chevron-icon--expanded' : ''}`}>
                  <ChevronDown size={16} />
                </span>
              </IconButton>
            </span>
          )}
        </div>
        {item.children && (
          <ul
            id={submenuId}
            className="pl-[var(--size-12)]!"
            aria-label={t(item.translationKey)}
            hidden={!isExpanded}
          >
            {item.children.map((child) => {
              const target = child.targetLabel ?? child.label
              return (
                <li key={child.label}>
                  <Link
                    className={`business-nav__link wds-text-nav${selected === target ? ' business-nav__link--active' : ''}`}
                    href={child.href}
                    aria-current={selected === target ? 'page' : undefined}
                    onClick={(event) => {
                      if (
                        event.button !== 0 ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey
                      )
                        return
                      event.preventDefault()
                      onSelect(target)
                    }}
                  >
                    <span className="icon-container-small" aria-hidden="true">
                      {child.icon}
                    </span>
                    <span>{t(child.translationKey)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </li>
    )
  }

  return (
    <nav className="business-nav wds-text-nav" aria-label="Business navigation">
      <ul className="business-nav__main">{items.filter((item) => !item.footer).map(renderItem)}</ul>
      <ul className="business-nav__footer">
        {items.filter((item) => item.footer).map(renderItem)}
      </ul>
    </nav>
  )
}
