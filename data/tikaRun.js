// Real output of DSARP run on Apache Tika at commit 697d7c0 (stages 1-7 and the compiler check of stage 8).
// Generated from results/tika/ of that run.

export const RUN = {
 "commit": "697d7c047daf1f661a4ed067bbc8f9c58bb6faa2",
 "packages": [
  {
   "id": "org.apache.tika",
   "classes": 1
  },
  {
   "id": "org.apache.tika.config",
   "classes": 12
  },
  {
   "id": "org.apache.tika.detect",
   "classes": 25
  },
  {
   "id": "org.apache.tika.digest",
   "classes": 8
  },
  {
   "id": "org.apache.tika.extractor",
   "classes": 19
  },
  {
   "id": "org.apache.tika.io",
   "classes": 9
  },
  {
   "id": "org.apache.tika.language.translate",
   "classes": 3
  },
  {
   "id": "org.apache.tika.metadata",
   "classes": 42
  },
  {
   "id": "org.apache.tika.metadata.writefilter",
   "classes": 4
  },
  {
   "id": "org.apache.tika.mime",
   "classes": 17
  },
  {
   "id": "org.apache.tika.parser",
   "classes": 25
  },
  {
   "id": "org.apache.tika.parser.external",
   "classes": 5
  },
  {
   "id": "org.apache.tika.parser.multiple",
   "classes": 3
  },
  {
   "id": "org.apache.tika.renderer",
   "classes": 9
  },
  {
   "id": "org.apache.tika.sax",
   "classes": 39
  },
  {
   "id": "org.apache.tika.sax.xpath",
   "classes": 12
  },
  {
   "id": "org.apache.tika.utils",
   "classes": 16
  }
 ],
 "edges": [
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.io",
   "w": 6
  },
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.parser",
   "w": 5
  },
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.metadata",
   "w": 7
  },
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.extractor",
   "w": 2
  },
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.parser",
   "w": 4
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.metadata",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.mime",
   "w": 4
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.io",
   "w": 2
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.config",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.external",
   "to": "org.apache.tika.sax",
   "w": 1
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.utils",
   "w": 8
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.io",
   "w": 17
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.config",
   "w": 14
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.mime",
   "w": 19
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.metadata",
   "w": 25
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.parser",
   "w": 17
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.parser.external",
   "w": 1
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.metadata",
   "w": 14
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.sax.xpath",
   "w": 3
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.parser",
   "w": 5
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.config",
   "w": 1
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.sax",
   "to": "org.apache.tika.io",
   "w": 1
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.parser",
   "w": 3
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.utils",
   "w": 2
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.detect",
   "w": 1
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.parser",
   "w": 4
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.detect",
   "w": 2
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.sax",
   "w": 3
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.metadata",
   "w": 2
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.language.translate",
   "w": 2
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.mime",
   "w": 1
  },
  {
   "from": "org.apache.tika",
   "to": "org.apache.tika.io",
   "w": 1
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.metadata",
   "w": 6
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.detect",
   "w": 5
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.io",
   "w": 2
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika",
   "w": 1
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.parser",
   "w": 2
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika.config",
   "w": 1
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.parser",
   "w": 23
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.metadata",
   "w": 23
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.mime",
   "w": 7
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.config",
   "w": 4
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.io",
   "w": 10
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.detect",
   "w": 4
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.sax",
   "w": 6
  },
  {
   "from": "org.apache.tika.extractor",
   "to": "org.apache.tika.utils",
   "w": 3
  },
  {
   "from": "org.apache.tika.language.translate",
   "to": "org.apache.tika.config",
   "w": 4
  },
  {
   "from": "org.apache.tika.language.translate",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.metadata.writefilter",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.metadata.writefilter",
   "to": "org.apache.tika.metadata",
   "w": 5
  },
  {
   "from": "org.apache.tika.metadata.writefilter",
   "to": "org.apache.tika.config",
   "w": 1
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.io",
   "w": 6
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.mime",
   "w": 2
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.parser",
   "w": 2
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.metadata",
   "w": 6
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.config",
   "w": 2
  },
  {
   "from": "org.apache.tika.renderer",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.metadata",
   "to": "org.apache.tika.metadata.writefilter",
   "w": 1
  },
  {
   "from": "org.apache.tika.metadata",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.sax.xpath",
   "to": "org.apache.tika.sax",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.parser",
   "w": 7
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.mime",
   "w": 4
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.utils",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.metadata",
   "w": 5
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.io",
   "w": 2
  },
  {
   "from": "org.apache.tika.parser.multiple",
   "to": "org.apache.tika.sax",
   "w": 1
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.io",
   "w": 2
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.parser",
   "w": 4
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.metadata",
   "w": 3
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.config",
   "w": 1
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.sax",
   "w": 1
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.mime",
   "w": 3
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.metadata",
   "w": 8
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.utils",
   "w": 3
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.parser",
   "w": 1
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.metadata",
   "w": 24
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.sax",
   "w": 15
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.utils",
   "w": 7
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.mime",
   "w": 16
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.config",
   "w": 11
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.extractor",
   "w": 5
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.io",
   "w": 15
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.parser.multiple",
   "w": 2
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.detect",
   "w": 6
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.renderer",
   "w": 3
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.digest",
   "w": 3
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.metadata.writefilter",
   "w": 2
  }
 ],
 "cut": [
  {
   "from": "org.apache.tika.digest",
   "to": "org.apache.tika.extractor"
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.mime"
  },
  {
   "from": "org.apache.tika.detect",
   "to": "org.apache.tika.parser.external"
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.parser"
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.utils"
  },
  {
   "from": "org.apache.tika.config",
   "to": "org.apache.tika.detect"
  },
  {
   "from": "org.apache.tika.mime",
   "to": "org.apache.tika"
  },
  {
   "from": "org.apache.tika.metadata",
   "to": "org.apache.tika.metadata.writefilter"
  },
  {
   "from": "org.apache.tika.metadata",
   "to": "org.apache.tika.utils"
  },
  {
   "from": "org.apache.tika.sax.xpath",
   "to": "org.apache.tika.sax"
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.io"
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.parser"
  },
  {
   "from": "org.apache.tika.utils",
   "to": "org.apache.tika.sax"
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.mime"
  },
  {
   "from": "org.apache.tika.io",
   "to": "org.apache.tika.parser"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.sax"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.mime"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.extractor"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.parser.multiple"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.detect"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.renderer"
  },
  {
   "from": "org.apache.tika.parser",
   "to": "org.apache.tika.digest"
  }
 ],
 "order": [
  "org.apache.tika.parser.external",
  "org.apache.tika.extractor",
  "org.apache.tika",
  "org.apache.tika.language.translate",
  "org.apache.tika.renderer",
  "org.apache.tika.parser.multiple",
  "org.apache.tika.sax",
  "org.apache.tika.mime",
  "org.apache.tika.digest",
  "org.apache.tika.detect",
  "org.apache.tika.parser",
  "org.apache.tika.metadata.writefilter",
  "org.apache.tika.io",
  "org.apache.tika.utils",
  "org.apache.tika.metadata",
  "org.apache.tika.config",
  "org.apache.tika.sax.xpath"
 ],
 "plans": {
  "merge_translate_into_tika": {
   "left_on_cycle": [
    "org.apache.tika",
    "org.apache.tika.config",
    "org.apache.tika.detect",
    "org.apache.tika.digest",
    "org.apache.tika.extractor",
    "org.apache.tika.io",
    "org.apache.tika.metadata",
    "org.apache.tika.metadata.writefilter",
    "org.apache.tika.mime",
    "org.apache.tika.parser",
    "org.apache.tika.parser.external",
    "org.apache.tika.parser.multiple",
    "org.apache.tika.renderer",
    "org.apache.tika.sax",
    "org.apache.tika.sax.xpath",
    "org.apache.tika.utils"
   ],
   "moves": [
    {
     "cls": "org.apache.tika.language.translate.DefaultTranslator",
     "op": "move_class",
     "from": "org.apache.tika.language.translate",
     "to": "org.apache.tika"
    },
    {
     "cls": "org.apache.tika.language.translate.EmptyTranslator",
     "op": "move_class",
     "from": "org.apache.tika.language.translate",
     "to": "org.apache.tika"
    },
    {
     "cls": "org.apache.tika.language.translate.Translator",
     "op": "move_class",
     "from": "org.apache.tika.language.translate",
     "to": "org.apache.tika"
    }
   ],
   "score": 0.0537,
   "benefit": 0.0529,
   "new_smells": 0,
   "after": {
    "present": true,
    "core_packages_on_cycle": 16,
    "packages": [
     "org.apache.tika",
     "org.apache.tika.config",
     "org.apache.tika.detect",
     "org.apache.tika.digest",
     "org.apache.tika.extractor",
     "org.apache.tika.io",
     "org.apache.tika.metadata",
     "org.apache.tika.metadata.writefilter",
     "org.apache.tika.mime",
     "org.apache.tika.parser",
     "org.apache.tika.parser.external",
     "org.apache.tika.parser.multiple",
     "org.apache.tika.renderer",
     "org.apache.tika.sax",
     "org.apache.tika.sax.xpath",
     "org.apache.tika.utils"
    ],
    "dependencies_to_cut": 22
   },
   "new": []
  },
  "most_removed": {
   "left_on_cycle": [
    "org.apache.tika.config",
    "org.apache.tika.detect",
    "org.apache.tika.extractor",
    "org.apache.tika.io",
    "org.apache.tika.metadata",
    "org.apache.tika.metadata.writefilter",
    "org.apache.tika.mime",
    "org.apache.tika.parser",
    "org.apache.tika.parser.external",
    "org.apache.tika.renderer",
    "org.apache.tika.sax",
    "org.apache.tika.utils"
   ],
   "moves": [
    {
     "cls": "org.apache.tika.parser.multiple.AbstractMultipleParser",
     "op": "move_class",
     "from": "org.apache.tika.parser.multiple",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.parser.ParserDecorator",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.utils.ParserUtils",
     "op": "move_class",
     "from": "org.apache.tika.utils",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.metadata.ExternalProcess",
     "op": "move_class",
     "from": "org.apache.tika.metadata",
     "to": "org.apache.tika.parser.external2"
    },
    {
     "cls": "org.apache.tika.renderer.Renderer",
     "op": "move_class",
     "from": "org.apache.tika.renderer",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.renderer.CompositeRenderer",
     "op": "move_class",
     "from": "org.apache.tika.renderer",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.parser.AbstractEncodingDetectorParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.detect"
    },
    {
     "cls": "org.apache.tika.digest.Digester",
     "op": "move_class",
     "from": "org.apache.tika.digest",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.sax.xpath.MatchingContentHandler",
     "op": "move_class",
     "from": "org.apache.tika.sax.xpath",
     "to": "org.apache.tika.sax"
    },
    {
     "cls": "org.apache.tika.parser.PasswordProvider",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.extractor"
    },
    {
     "cls": "org.apache.tika.digest.DigestHelper",
     "op": "move_class",
     "from": "org.apache.tika.digest",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.parser.RegexCaptureParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.utils.ServiceLoaderUtils",
     "op": "move_class",
     "from": "org.apache.tika.utils",
     "to": "org.apache.tika.config"
    },
    {
     "cls": "org.apache.tika.parser.CryptoParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.metadata.TikaPagedText",
     "op": "move_class",
     "from": "org.apache.tika.metadata",
     "to": "org.apache.tika.renderer"
    },
    {
     "cls": "org.apache.tika.parser.ParserPostProcessor",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.sax"
    },
    {
     "cls": "org.apache.tika.config.ParseContextConfig",
     "op": "move_class",
     "from": "org.apache.tika.config",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.parser.multiple.FallbackParser",
     "op": "move_class",
     "from": "org.apache.tika.parser.multiple",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.parser.ErrorParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.mime"
    },
    {
     "cls": "org.apache.tika.digest.DigesterFactory",
     "op": "move_class",
     "from": "org.apache.tika.digest",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.metadata.writefilter.MetadataWriteFilter",
     "op": "move_class",
     "from": "org.apache.tika.metadata.writefilter",
     "to": "org.apache.tika.metadata"
    },
    {
     "cls": "org.apache.tika.parser.StatefulParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.extractor"
    },
    {
     "cls": "org.apache.tika.config.TikaActivator",
     "op": "move_class",
     "from": "org.apache.tika.config",
     "to": "org.apache.tika.detect"
    },
    {
     "cls": "org.apache.tika.digest.SkipContainerDocumentDigest",
     "op": "move_class",
     "from": "org.apache.tika.digest",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.sax.OfflineContentHandler",
     "op": "move_class",
     "from": "org.apache.tika.sax",
     "to": "org.apache.tika.utils"
    },
    {
     "cls": "org.apache.tika.sax.DIFContentHandler",
     "op": "move_class",
     "from": "org.apache.tika.sax",
     "to": "org.apache.tika.metadata"
    },
    {
     "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
     "op": "delete_member",
     "from": null,
     "to": null
    },
    {
     "cls": "org.apache.tika.io.TikaInputStream",
     "op": "remove_unused_import",
     "from": null,
     "to": null
    },
    {
     "cls": null,
     "op": "extract_interface",
     "from": null,
     "to": null
    },
    {
     "cls": null,
     "op": "extract_interface",
     "from": null,
     "to": null
    },
    {
     "cls": null,
     "op": "extract_interface",
     "from": null,
     "to": null
    }
   ],
   "score": -0.5211,
   "benefit": 0.5318,
   "new_smells": 3.3,
   "after": {
    "present": true,
    "core_packages_on_cycle": 12,
    "packages": [
     "org.apache.tika.config",
     "org.apache.tika.detect",
     "org.apache.tika.extractor",
     "org.apache.tika.io",
     "org.apache.tika.metadata",
     "org.apache.tika.metadata.writefilter",
     "org.apache.tika.mime",
     "org.apache.tika.parser",
     "org.apache.tika.parser.external",
     "org.apache.tika.renderer",
     "org.apache.tika.sax",
     "org.apache.tika.utils"
    ],
    "dependencies_to_cut": 9
   },
   "new": [
    {
     "type": "cyclic_dependency",
     "packages": [
      "org.apache.tika.config",
      "org.apache.tika.detect",
      "org.apache.tika.extractor",
      "org.apache.tika.io",
      "org.apache.tika.metadata",
      "org.apache.tika.metadata.writefilter",
      "org.apache.tika.mime",
      "org.apache.tika.parser",
      "org.apache.tika.parser.external",
      "org.apache.tika.parser.external2",
      "org.apache.tika.renderer",
      "org.apache.tika.sax",
      "org.apache.tika.utils"
     ],
     "central": null
    },
    {
     "type": "unstable_dependency",
     "packages": null,
     "central": "org.apache.tika.utils"
    }
   ]
  },
  "budget_25": {
   "left_on_cycle": [
    "org.apache.tika.config",
    "org.apache.tika.detect",
    "org.apache.tika.digest",
    "org.apache.tika.extractor",
    "org.apache.tika.io",
    "org.apache.tika.metadata",
    "org.apache.tika.metadata.writefilter",
    "org.apache.tika.mime",
    "org.apache.tika.parser",
    "org.apache.tika.parser.external",
    "org.apache.tika.parser.multiple",
    "org.apache.tika.renderer",
    "org.apache.tika.sax",
    "org.apache.tika.utils"
   ],
   "moves": [
    {
     "cls": "org.apache.tika.utils.ParserUtils",
     "op": "move_class",
     "from": "org.apache.tika.utils",
     "to": "org.apache.tika.parser"
    },
    {
     "cls": "org.apache.tika.sax.xpath.MatchingContentHandler",
     "op": "move_class",
     "from": "org.apache.tika.sax.xpath",
     "to": "org.apache.tika.sax"
    },
    {
     "cls": "org.apache.tika.utils.ServiceLoaderUtils",
     "op": "move_class",
     "from": "org.apache.tika.utils",
     "to": "org.apache.tika.config"
    },
    {
     "cls": "org.apache.tika.config.TikaActivator",
     "op": "move_class",
     "from": "org.apache.tika.config",
     "to": "org.apache.tika.detect"
    },
    {
     "cls": "org.apache.tika.parser.RenderingParser",
     "op": "move_class",
     "from": "org.apache.tika.parser",
     "to": "org.apache.tika.renderer"
    },
    {
     "cls": "org.apache.tika.sax.OfflineContentHandler",
     "op": "move_class",
     "from": "org.apache.tika.sax",
     "to": "org.apache.tika.utils"
    },
    {
     "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
     "op": "delete_member",
     "from": null,
     "to": null
    },
    {
     "cls": "org.apache.tika.io.TikaInputStream",
     "op": "remove_unused_import",
     "from": null,
     "to": null
    },
    {
     "cls": null,
     "op": "extract_interface",
     "from": null,
     "to": null
    },
    {
     "cls": null,
     "op": "extract_interface",
     "from": null,
     "to": null
    }
   ],
   "score": 0.036,
   "benefit": 0.3273,
   "new_smells": 1.0,
   "after": {
    "present": true,
    "core_packages_on_cycle": 14,
    "packages": [
     "org.apache.tika.config",
     "org.apache.tika.detect",
     "org.apache.tika.digest",
     "org.apache.tika.extractor",
     "org.apache.tika.io",
     "org.apache.tika.metadata",
     "org.apache.tika.metadata.writefilter",
     "org.apache.tika.mime",
     "org.apache.tika.parser",
     "org.apache.tika.parser.external",
     "org.apache.tika.parser.multiple",
     "org.apache.tika.renderer",
     "org.apache.tika.sax",
     "org.apache.tika.utils"
    ],
    "dependencies_to_cut": 14
   },
   "new": [
    {
     "type": "unstable_dependency",
     "packages": null,
     "central": "org.apache.tika.utils"
    }
   ]
  }
 },
 "summary": [
  {
   "name": "most_removed",
   "ops": 31,
   "score": -0.5211,
   "benefit": 0.5318,
   "new": 3.3,
   "cost": 248.377,
   "left": 12,
   "cut": 9,
   "checks": "warning"
  },
  {
   "name": "alternative",
   "ops": 31,
   "score": -0.5218,
   "benefit": 0.5318,
   "new": 3.3,
   "cost": 251.091,
   "left": 12,
   "cut": 9,
   "checks": "warning"
  },
  {
   "name": "budget_50",
   "ops": 17,
   "score": -0.9025,
   "benefit": 0.3682,
   "new": 4.5,
   "cost": 121.765,
   "left": 14,
   "cut": 13,
   "checks": "warning"
  },
  {
   "name": "budget_25",
   "ops": 10,
   "score": 0.036,
   "benefit": 0.3273,
   "new": 1.0,
   "cost": 61.876,
   "left": 14,
   "cut": 14,
   "checks": "warning"
  },
  {
   "name": "merge_multiple_into_parser",
   "ops": 3,
   "score": 0.0468,
   "benefit": 0.0529,
   "new": 0,
   "cost": 19.6,
   "left": 16,
   "cut": 21,
   "checks": "warning"
  },
  {
   "name": "merge_translate_into_tika",
   "ops": 3,
   "score": 0.0537,
   "benefit": 0.0529,
   "new": 0,
   "cost": 21.2,
   "left": 16,
   "cut": 22,
   "checks": "warning"
  },
  {
   "name": "merge_writefilter_into_metadata",
   "ops": 4,
   "score": 0.0336,
   "benefit": 0.0529,
   "new": 0,
   "cost": 26.6,
   "left": 16,
   "cut": 21,
   "checks": "blocked"
  }
 ]
};
