import { useEffect, useMemo, useRef, useState } from 'react'

import { useInView } from 'react-intersection-observer'

import { componentPreviewHtml, componentPreviewJsx, componentPreviewVue } from '@util/transformers'
import { componentBreakpoints } from '@data/breakpoints'
import { applyThemeToHtml, toTokenClasses } from '@util/lib/theme-inject'
import { usePreviewTheme } from '@util/lib/theme-store'

import LockedCode from '@component/LockedCode'
import PreviewCreator from '@component/PreviewCreator'
import PreviewBreakpoint from '@component/PreviewBreakpoint'
import PreviewCode from '@component/PreviewCode'
import PreviewCopy from '@component/PreviewCopy'
import PreviewIframe from '@component/PreviewIframe'
import PreviewInteractive from '@component/PreviewInteractive'
import PreviewTheme from '@component/PreviewTheme'
import PreviewTokens from '@component/PreviewTokens'
import PreviewTitle from '@component/PreviewTitle'
import PreviewView from '@component/PreviewView'
import PreviewType from '@component/PreviewType'

export default function ComponentPreview({ componentData, componentContainer }) {
  const refIframe = useRef(null)

  const [codeType, setCodeType] = useState('html')
  const [componentCode, setComponentCode] = useState('')
  const [componentHtml, setComponentHtml] = useState('')
  const [componentJsx, setComponentJsx] = useState('')
  const [componentVue, setComponentVue] = useState('')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isInteractive, setIsInteractive] = useState(false)
  const [useTokens, setUseTokens] = useState(false)
  const [locked, setLocked] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [previewCode, setPreviewCode] = useState('')
  const [previewWidth, setPreviewWidth] = useState('100%')
  const [showPreview, setShowPreview] = useState(true)

  const [themeId] = usePreviewTheme()

  const { ref, inView } = useInView({
    threshold: 0,
    triggerOnce: true,
  })

  const {
    id: componentId,
    title: componentTitle,
    slug: componentSlug,
    category: componentCategory,
    container: componentSpace,
    creator: componentCreator,
    dark: componentHasDark,
    interactive: componentHasInteractive,
    pack: componentPack,
  } = componentData

  // for the unlock panel on paid components
  const single = componentPack?.componentPrice ? { id: componentId, price: componentPack.componentPrice } : null

  const trueComponentContainer = componentSpace || componentContainer?.previewInner
  const componentWrapper = componentContainer?.previewHeight || 'h-[400px] lg:h-[600px]'

  // the theme is applied to what the iframe shows, never to the code the visitor copies
  const shownHtml = useMemo(
    () => applyThemeToHtml(componentHtml, { themeId, fileIsDark: !!(componentHasDark && isDarkMode) }),
    [componentHtml, themeId, componentHasDark, isDarkMode],
  )

  // "theme tokens" rewrites the palette classes of the code the visitor copies (html, jsx or vue)
  const shownCode = useMemo(
    () => (useTokens ? toTokenClasses(previewCode, { fileIsDark: !!(componentHasDark && isDarkMode) }) : previewCode),
    [useTokens, previewCode, componentHasDark, isDarkMode],
  )

  const componentHash = `component-${componentId}`

  useEffect(() => {
    if (inView) {
      fetchHtml({
        useDark: isDarkMode,
      })
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView])

  useEffect(() => {
    if (inView) {
      fetchHtml({
        useDark: isDarkMode,
        useInteractive: isInteractive,
      })
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDarkMode, isInteractive])

  useEffect(() => {
    if (inView) {
      const transformedHtml = componentPreviewHtml(
        componentCode,
        trueComponentContainer,
        isDarkMode,
      )

      setComponentHtml(transformedHtml)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    codeType === 'html' && setPreviewCode(componentCode)
    codeType === 'jsx' && setPreviewCode(componentJsx)
    codeType === 'vue' && setPreviewCode(componentVue)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeType])

  async function fetchHtml(useOptions = {}) {
    const { useDark, useInteractive } = useOptions

    const useDarkMode = componentHasDark && useDark
    const useInteractiveMode = componentHasInteractive && useInteractive

    // Code only ever comes from /api/component-code, which checks access on the server.
    const query = new URLSearchParams({ category: componentCategory, slug: componentSlug, id: String(componentId) })
    useDarkMode && query.set('dark', '1')
    useInteractiveMode && query.set('interactive', '1')

    const load = async (extra = '') => fetch(`/api/component-code?${query}${extra}`)

    let response = await load()
    let isLocked = false

    // Paid component the visitor has not bought: show the live preview, keep the code out of the page.
    if (response.status === 403) {
      response = await load('&mode=preview')
      isLocked = true
    }

    if (!response.ok) {
      setLoadError(`Could not load component ${componentId}.`)
      return
    }
    setLoadError('')

    const textResponse = await response.text()
    const transformedHtml = componentPreviewHtml(textResponse, trueComponentContainer, useDark)

    setLocked(isLocked)
    setComponentHtml(transformedHtml)

    if (isLocked) {
      // never keep the source of a locked component in state
      setComponentCode('')
      setPreviewCode('')
      setComponentJsx('')
      setComponentVue('')
      return
    }

    setPreviewCode(textResponse)
    setComponentCode(textResponse)
    setComponentJsx(componentPreviewJsx(textResponse))
    setComponentVue(componentPreviewVue(textResponse))
  }

  return (
    <div ref={ref} id={componentHash}>
      <div className="space-y-4">
        <div className="lg:flex lg:items-center">
          {(componentCode || locked) && (
            <div className="flex flex-wrap items-center  gap-2 sm:gap-4">
              <PreviewView handleSetShowPreview={setShowPreview}  />

              {!locked && <PreviewType componentId={componentId} handleSetCodeType={setCodeType} />}

              {!locked && <PreviewCopy componentCode={shownCode} codeType={codeType} />}

              <PreviewTheme />

              {!locked && <PreviewTokens useTokens={useTokens} handleSetUseTokens={setUseTokens} />}

              {componentHasInteractive && (
                <PreviewInteractive
                  isInteractive={isInteractive}
                  handleSetIsInteractive={setIsInteractive}
                />
              )}

            </div>
          )}

          <div className="hidden lg:flex lg:flex-1 lg:items-end lg:justify-end lg:gap-4">
                <PreviewBreakpoint
                  handleSetPreviewWidth={setPreviewWidth}
                />

          </div>
        </div>

        {loadError && (
          <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>{componentTitle}</strong>: {loadError}
          </p>
        )}

        <div className="relative">
          <div>
            <PreviewIframe
              showPreview={showPreview}
              componentHtml={shownHtml}
              componentTitle={componentTitle}
              previewWidth={previewWidth}
              previewHeight={componentWrapper}
              refIframe={refIframe}
              previewDark={componentHasDark && isDarkMode}
            />

            {locked ? (
              <LockedCode hidden={showPreview} pack={componentPack} single={single} />
            ) : (
              <PreviewCode
                componentId={componentId}
                showPreview={showPreview}
                codeType={codeType}
                showToggle={!isInteractive}
                componentCode={shownCode}
              />
            )}
          </div>
        </div>

       
      </div>
    </div>
  )
}