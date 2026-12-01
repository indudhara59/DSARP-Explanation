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
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   }
  ],
  "score": -0.5875,
  "benefit": 0.5318,
  "new_smells": 3.3,
  "after": {
   "present": true,
   "core_packages_on_cycle": 12,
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
    "size": 13
   },
   {
    "type": "unstable_dependency",
    "central": "org.apache.tika.utils"
   }
  ],
  "detector": {
   "targets": 106,
   "removed": 8,
   "smaller": 71
  }
 },
 "alternative": {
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
    "cls": "org.apache.tika.parser.EmptyParser",
    "op": "move_class",
    "from": "org.apache.tika.parser",
    "to": "org.apache.tika.sax"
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
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   }
  ],
  "score": -0.5889,
  "benefit": 0.5318,
  "new_smells": 3.3,
  "after": {
   "present": true,
   "core_packages_on_cycle": 12,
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
    "size": 13
   },
   {
    "type": "unstable_dependency",
    "central": "org.apache.tika.utils"
   }
  ],
  "detector": {
   "targets": 106,
   "removed": 8,
   "smaller": 71
  }
 },
 "budget_50": {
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
    "cls": "org.apache.tika.config.ParseContextConfig",
    "op": "move_class",
    "from": "org.apache.tika.config",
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
    "cls": "org.apache.tika.sax.OfflineContentHandler",
    "op": "move_class",
    "from": "org.apache.tika.sax",
    "to": "org.apache.tika.utils"
   },
   {
    "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
    "op": "delete_member",
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   }
  ],
  "score": -0.9507,
  "benefit": 0.3682,
  "new_smells": 4.5,
  "after": {
   "present": true,
   "core_packages_on_cycle": 14,
   "dependencies_to_cut": 13
  },
  "new": [
   {
    "type": "cyclic_dependency",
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
     "org.apache.tika.parser.external2",
     "org.apache.tika.parser.multiple",
     "org.apache.tika.renderer",
     "org.apache.tika.sax",
     "org.apache.tika.utils"
    ],
    "size": 15
   },
   {
    "type": "unstable_dependency",
    "central": "org.apache.tika.utils"
   },
   {
    "type": "unstable_dependency",
    "central": "org.apache.tika.parser"
   }
  ],
  "detector": {
   "targets": 106,
   "removed": 8,
   "smaller": 51
  }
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
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   },
   {
    "cls": null,
    "op": "extract_interface",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.0314,
  "benefit": 0.3273,
  "new_smells": 1.0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 14,
   "dependencies_to_cut": 14
  },
  "new": [
   {
    "type": "unstable_dependency",
    "central": "org.apache.tika.utils"
   }
  ],
  "detector": {
   "targets": 106,
   "removed": 3,
   "smaller": 1
  }
 },
 "merge_multiple_into_parser": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.language.translate",
   "org.apache.tika.metadata",
   "org.apache.tika.metadata.writefilter",
   "org.apache.tika.mime",
   "org.apache.tika.parser",
   "org.apache.tika.parser.external",
   "org.apache.tika.renderer",
   "org.apache.tika.sax",
   "org.apache.tika.sax.xpath",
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
    "cls": "org.apache.tika.parser.multiple.FallbackParser",
    "op": "move_class",
    "from": "org.apache.tika.parser.multiple",
    "to": "org.apache.tika.parser"
   },
   {
    "cls": "org.apache.tika.parser.multiple.SupplementingParser",
    "op": "move_class",
    "from": "org.apache.tika.parser.multiple",
    "to": "org.apache.tika.parser"
   }
  ],
  "score": 0.0373,
  "benefit": 0.0529,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 16,
   "dependencies_to_cut": 21
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 1,
   "smaller": 3
  }
 },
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
  "score": 0.0276,
  "benefit": 0.0529,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 16,
   "dependencies_to_cut": 22
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 1,
   "smaller": 1
  }
 },
 "merge_writefilter_into_metadata": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.language.translate",
   "org.apache.tika.metadata",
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
    "cls": "org.apache.tika.metadata.writefilter.MetadataWriteFilter",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.metadata.writefilter.MetadataWriteFilterFactory",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.metadata.writefilter.StandardWriteFilter",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.metadata.writefilter.StandardWriteFilterFactory",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   }
  ],
  "score": 0.0075,
  "benefit": 0.0529,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 16,
   "dependencies_to_cut": 21
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 2,
   "smaller": 61
  }
 },
 "pareto_max": {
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
    "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
    "op": "delete_member",
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.sax.xpath.MatchingContentHandler",
    "op": "move_class",
    "from": "org.apache.tika.sax.xpath",
    "to": "org.apache.tika.sax"
   },
   {
    "cls": "org.apache.tika.digest.DigestHelper",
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
    "cls": "org.apache.tika.config.TikaActivator",
    "op": "move_class",
    "from": "org.apache.tika.config",
    "to": "org.apache.tika.detect"
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.1566,
  "benefit": 0.2455,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 14,
   "dependencies_to_cut": 16
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 4,
   "smaller": 50
  }
 },
 "pareto_mid": {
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
    "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
    "op": "delete_member",
    "from": "",
    "to": ""
   },
   {
    "cls": "org.apache.tika.sax.xpath.MatchingContentHandler",
    "op": "move_class",
    "from": "org.apache.tika.sax.xpath",
    "to": "org.apache.tika.sax"
   },
   {
    "cls": "org.apache.tika.digest.DigestHelper",
    "op": "move_class",
    "from": "org.apache.tika.digest",
    "to": "org.apache.tika.parser"
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.1639,
  "benefit": 0.1636,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 14,
   "dependencies_to_cut": 18
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 0,
   "smaller": 1
  }
 },
 "pareto_min": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.language.translate",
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
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.0408,
  "benefit": 0.0409,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 17,
   "dependencies_to_cut": 21
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 0,
   "smaller": 0
  }
 },
 "beam": {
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
   "org.apache.tika.sax.xpath",
   "org.apache.tika.utils"
  ],
  "moves": [
   {
    "cls": "org.apache.tika.mime.MimeTypes#getMimeType(java.io.File)",
    "op": "delete_member",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.1423,
  "benefit": 0.1059,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 15,
   "dependencies_to_cut": 21
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 0,
   "smaller": 0
  }
 },
 "break_max": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.metadata.writefilter",
   "org.apache.tika.mime",
   "org.apache.tika.parser",
   "org.apache.tika.parser.external",
   "org.apache.tika.renderer",
   "org.apache.tika.sax",
   "org.apache.tika.sax.xpath",
   "org.apache.tika.utils"
  ],
  "moves": [
   {
    "cls": "org.apache.tika.metadata.writefilter.MetadataWriteFilter",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.utils.ServiceLoaderUtils#newInstance(java.lang.Class,org.apache.tika.config.ServiceLoader)",
    "op": "move_member",
    "from": "",
    "to": "org.apache.tika.config.ServiceLoader"
   },
   {
    "cls": "org.apache.tika.utils.DateUtils",
    "op": "move_class",
    "from": "org.apache.tika.utils",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.parser.multiple.AbstractMultipleParser",
    "op": "move_class",
    "from": "org.apache.tika.parser.multiple",
    "to": "org.apache.tika.parser"
   },
   {
    "cls": "org.apache.tika.parser.multiple.FallbackParser",
    "op": "move_class",
    "from": "org.apache.tika.parser.multiple",
    "to": "org.apache.tika.parser"
   },
   {
    "cls": "org.apache.tika.language.translate.DefaultTranslator",
    "op": "move_class",
    "from": "org.apache.tika.language.translate",
    "to": "org.apache.tika.config"
   },
   {
    "cls": "org.apache.tika.language.translate.EmptyTranslator",
    "op": "move_class",
    "from": "org.apache.tika.language.translate",
    "to": "org.apache.tika.config"
   },
   {
    "cls": "org.apache.tika.language.translate.Translator",
    "op": "move_class",
    "from": "org.apache.tika.language.translate",
    "to": "org.apache.tika.config"
   },
   {
    "cls": "org.apache.tika.io.TikaInputStream",
    "op": "remove_unused_import",
    "from": "",
    "to": ""
   }
  ],
  "score": 0.1057,
  "benefit": 0.2045,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 14,
   "dependencies_to_cut": 17
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 8,
   "smaller": 54
  }
 },
 "break_mid": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.language.translate",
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
    "cls": "org.apache.tika.metadata.writefilter.MetadataWriteFilter",
    "op": "move_class",
    "from": "org.apache.tika.metadata.writefilter",
    "to": "org.apache.tika.metadata"
   },
   {
    "cls": "org.apache.tika.utils.ServiceLoaderUtils#newInstance(java.lang.Class,org.apache.tika.config.ServiceLoader)",
    "op": "move_member",
    "from": "",
    "to": "org.apache.tika.config.ServiceLoader"
   },
   {
    "cls": "org.apache.tika.utils.DateUtils",
    "op": "move_class",
    "from": "org.apache.tika.utils",
    "to": "org.apache.tika.metadata"
   }
  ],
  "score": 0.1287,
  "benefit": 0.1227,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 16,
   "dependencies_to_cut": 19
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 6,
   "smaller": 52
  }
 },
 "break_min": {
  "left_on_cycle": [
   "org.apache.tika",
   "org.apache.tika.config",
   "org.apache.tika.detect",
   "org.apache.tika.digest",
   "org.apache.tika.extractor",
   "org.apache.tika.io",
   "org.apache.tika.language.translate",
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
    "cls": "org.apache.tika.utils.ServiceLoaderUtils#newInstance(java.lang.Class,org.apache.tika.config.ServiceLoader)",
    "op": "move_member",
    "from": "",
    "to": "org.apache.tika.config.ServiceLoader"
   }
  ],
  "score": 0.0139,
  "benefit": 0.0409,
  "new_smells": 0,
  "after": {
   "present": true,
   "core_packages_on_cycle": 17,
   "dependencies_to_cut": 21
  },
  "new": [],
  "detector": {
   "targets": 106,
   "removed": 1,
   "smaller": 0
  }
 }
},
 "summary": [
 {
  "name": "most_removed",
  "ops": 31,
  "score": -0.5875,
  "benefit": 0.5318,
  "new": 3.3,
  "cost": 248.377,
  "left": 12,
  "cut": 9,
  "checks": "blocked",
  "detector_removed": 8,
  "detector_smaller": 71,
  "backend": "highs"
 },
 {
  "name": "alternative",
  "ops": 31,
  "score": -0.5889,
  "benefit": 0.5318,
  "new": 3.3,
  "cost": 251.091,
  "left": 12,
  "cut": 9,
  "checks": "blocked",
  "detector_removed": 8,
  "detector_smaller": 71,
  "backend": "highs"
 },
 {
  "name": "budget_50",
  "ops": 17,
  "score": -0.9507,
  "benefit": 0.3682,
  "new": 4.5,
  "cost": 121.765,
  "left": 14,
  "cut": 13,
  "checks": "warning",
  "detector_removed": 8,
  "detector_smaller": 51,
  "backend": "highs"
 },
 {
  "name": "budget_25",
  "ops": 10,
  "score": 0.0314,
  "benefit": 0.3273,
  "new": 1.0,
  "cost": 61.876,
  "left": 14,
  "cut": 14,
  "checks": "warning",
  "detector_removed": 3,
  "detector_smaller": 1,
  "backend": "highs"
 },
 {
  "name": "merge_multiple_into_parser",
  "ops": 3,
  "score": 0.0373,
  "benefit": 0.0529,
  "new": 0,
  "cost": 19.6,
  "left": 16,
  "cut": 21,
  "checks": "warning",
  "detector_removed": 1,
  "detector_smaller": 3,
  "backend": "enumeration"
 },
 {
  "name": "merge_translate_into_tika",
  "ops": 3,
  "score": 0.0276,
  "benefit": 0.0529,
  "new": 0,
  "cost": 21.2,
  "left": 16,
  "cut": 22,
  "checks": "warning",
  "detector_removed": 1,
  "detector_smaller": 1,
  "backend": "enumeration"
 },
 {
  "name": "merge_writefilter_into_metadata",
  "ops": 4,
  "score": 0.0075,
  "benefit": 0.0529,
  "new": 0,
  "cost": 26.6,
  "left": 16,
  "cut": 21,
  "checks": "blocked",
  "detector_removed": 2,
  "detector_smaller": 61,
  "backend": "enumeration"
 },
 {
  "name": "pareto_max",
  "ops": 6,
  "score": 0.1566,
  "benefit": 0.2455,
  "new": 0,
  "cost": 38.511,
  "left": 14,
  "cut": 16,
  "checks": "warning",
  "detector_removed": 4,
  "detector_smaller": 50,
  "backend": "cpsat+simulation"
 },
 {
  "name": "pareto_mid",
  "ops": 4,
  "score": 0.1639,
  "benefit": 0.1636,
  "new": 0,
  "cost": 16.689,
  "left": 14,
  "cut": 18,
  "checks": "warning",
  "detector_removed": 0,
  "detector_smaller": 1,
  "backend": "cpsat+simulation"
 },
 {
  "name": "pareto_min",
  "ops": 1,
  "score": 0.0408,
  "benefit": 0.0409,
  "new": 0,
  "cost": 0.05,
  "left": 17,
  "cut": 21,
  "checks": "ok",
  "detector_removed": 0,
  "detector_smaller": 0,
  "backend": "cpsat+simulation"
 },
 {
  "name": "beam",
  "ops": 1,
  "score": 0.1423,
  "benefit": 0.1059,
  "new": 0,
  "cost": 1.5,
  "left": 15,
  "cut": 21,
  "checks": "warning",
  "detector_removed": 0,
  "detector_smaller": 0,
  "backend": "beam search+simulation"
 },
 {
  "name": "break_max",
  "ops": 9,
  "score": 0.1057,
  "benefit": 0.2045,
  "new": 0,
  "cost": 66.01,
  "left": 14,
  "cut": 17,
  "checks": "warning",
  "detector_removed": 8,
  "detector_smaller": 54,
  "backend": "cpsat+simulation (cycle breaker)"
 },
 {
  "name": "break_mid",
  "ops": 3,
  "score": 0.1287,
  "benefit": 0.1227,
  "new": 0,
  "cost": 23.688,
  "left": 16,
  "cut": 19,
  "checks": "warning",
  "detector_removed": 6,
  "detector_smaller": 52,
  "backend": "cpsat+simulation (cycle breaker)"
 },
 {
  "name": "break_min",
  "ops": 1,
  "score": 0.0139,
  "benefit": 0.0409,
  "new": 0,
  "cost": 6.7,
  "left": 17,
  "cut": 21,
  "checks": "warning",
  "detector_removed": 1,
  "detector_smaller": 0,
  "backend": "cpsat+simulation (cycle breaker)"
 }
],
 "verify": {
 "plan": "break_max",
 "compiles": true,
 "kept": 9,
 "dropped": 0,
 "new_errors_full_plan": 0,
 "new_smells_count": 0,
 "target_before": {
  "present": true,
  "core_packages_on_cycle": 17,
  "dependencies_to_cut": 22
 },
 "target_after": {
  "present": true,
  "core_packages_on_cycle": 14,
  "dependencies_to_cut": 17
 },
 "prediction_matches": true,
 "detector_removed": 8,
 "detector_smaller": 54,
 "detector_checked": 106,
 "detector_removed_repository": 11,
 "patch_lines": 744,
 "files_changed": 39,
 "api_breaks_without_stubs": 65,
 "patch_applies": true,
 "compat_patch_applies": true,
 "status": "reduced",
 "accepted": false,
 "why_not_accepted": "the build was switched off (--build none): only the compiler check of the sources was done; reflection: adds reflective lookups (tika-core/src/main/java/org/apache/tika/config/ServiceLoader.java (+2))",
 "level": "1",
 "seconds": 46.4,
 "tried": [
  {
   "plan": "break_max",
   "operations": 9,
   "kept": 9,
   "detector_removed": 8,
   "status": "reduced",
   "why_not_accepted": "the build was switched off (--build none): only the compiler check of the sources was done; reflection: adds reflective lookups (tika-core/src/main/java/org/apache/tika/config/ServiceLoader.java (+2))"
  },
  {
   "plan": "break_mid",
   "operations": 3,
   "kept": 3,
   "detector_removed": 6,
   "status": "reduced",
   "why_not_accepted": "the build was switched off (--build none): only the compiler check of the sources was done; reflection: adds reflective lookups (tika-core/src/main/java/org/apache/tika/config/ServiceLoader.java (+2))"
  },
  {
   "plan": "pareto_max",
   "operations": 6,
   "kept": 6,
   "detector_removed": 4,
   "status": "reduced",
   "why_not_accepted": "the build was switched off (--build none): only the compiler check of the sources was done"
  },
  {
   "plan": "budget_25",
   "operations": 10,
   "kept": 9,
   "detector_removed": 3,
   "status": "made_worse",
   "why_not_accepted": "new smells on the compiled code: 1 package unstable dependency"
  }
 ],
 "reflection": {
  "ok": false,
  "added_lookups": [
   "tika-core/src/main/java/org/apache/tika/config/ServiceLoader.java (+2)"
  ],
  "old_names_in_strings": []
 },
 "api_breaks": {
  "count": 12,
  "covered_by_stubs": 7
 },
 "repository": {
  "checked": 401,
  "removed": 11,
  "smaller": 54,
  "not_reproduced": 46
 }
},
 "planner": {
 "version": "0.18.6",
 "recommended": "break_max",
 "pareto": {
  "pool": 73,
  "excluded": {
   "new smell alone": 8,
   "blocked alone": 2
  },
  "cuts": 0,
  "kept": 40,
  "evaluations": 75,
  "seconds": 1.36
 },
 "breaker": {
  "targets": 106,
  "not_reproduced": 13,
  "cuts": 55,
  "clean_cuts": 32,
  "evaluations": 60,
  "benders_cuts": 2,
  "seconds": 5.3
 },
 "communities": {
  "moves": 30
 },
 "confidence": {
  "value": 0.312,
  "level": "medium",
  "calibration": 0.5,
  "verified_before": 0,
  "agreement": 0.667,
  "coverage": null,
  "candidate_plans": 14
 }
}
};
