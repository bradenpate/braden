// Dress me up: visitors dress the header avatar from the illustration parts (Figma: POrtfolio WIP, bp-opengraph),
// and that outfit becomes the avatar on every page, and the favicon, until the tab closes (sessionStorage).
// Parts are SVG fragments with {tokens} for colors; render() stacks them in the same order as the Figma files.
(() => {
  const PARTS = {
   "neck": "<rect x=\"94.8662\" y=\"180.496\" width=\"77.5345\" height=\"87.0818\" rx=\"8.44429\" fill=\"{skin}\" {L} stroke=\"{ink}\"/>",
   "ears": "<g><path d=\"M198.359 112.011C198.761 107.105 203.059 103.5 207.96 103.958C213.554 104.481 217.333 109.991 215.796 115.381L208.432 141.203C207.568 144.233 204.584 146.12 201.465 145.61C198.211 145.077 195.895 142.115 196.164 138.831L198.359 112.011Z\" fill=\"{skin}\"/><path d=\"M201.465 145.61L200.831 149.781L201.465 145.61ZM215.796 115.381L211.739 114.178L215.796 115.381ZM215.796 115.381L211.739 114.178L204.376 139.999L208.432 141.203L212.489 142.407L219.852 116.585L215.796 115.381ZM196.164 138.831L200.367 139.224L202.563 112.404L198.359 112.011L194.155 111.618L191.96 138.438L196.164 138.831ZM201.465 145.61L202.099 141.439C201.036 141.265 200.28 140.297 200.367 139.224L196.164 138.831L191.96 138.438C191.51 143.934 195.386 148.889 200.831 149.781L201.465 145.61ZM208.432 141.203L204.376 139.999C204.093 140.989 203.118 141.606 202.099 141.439L201.465 145.61L200.831 149.781C206.049 150.635 211.043 147.476 212.489 142.407L208.432 141.203ZM207.96 103.958L207.616 108.166C210.559 108.441 212.548 111.341 211.739 114.178L215.796 115.381L219.852 116.585C222.118 108.641 216.548 100.52 208.305 99.7498L207.96 103.958ZM207.96 103.958L208.305 99.7498C201.082 99.0745 194.747 104.388 194.155 111.618L198.359 112.011L202.563 112.404C202.774 109.822 205.036 107.925 207.616 108.166L207.96 103.958Z\" fill=\"{ink}\"/></g><g><path d=\"M47.0396 115.383C45.5023 109.992 49.2818 104.482 54.8752 103.959C59.776 103.501 64.0744 107.106 64.476 112.012L66.6717 138.833C66.9406 142.117 64.6244 145.078 61.37 145.611C58.2517 146.122 55.2671 144.234 54.4031 141.204L47.0396 115.383Z\" fill=\"{skin}\"/><path d=\"M61.37 145.611L62.0042 149.782L61.37 145.611ZM64.476 112.012L60.2722 112.405L62.4679 139.226L66.6717 138.833L70.8755 138.44L68.6798 111.619L64.476 112.012ZM54.4031 141.204L58.4597 140.001L51.0962 114.179L47.0396 115.383L42.983 116.587L50.3465 142.408L54.4031 141.204ZM61.37 145.611L60.7358 141.44C59.7171 141.607 58.742 140.99 58.4597 140.001L54.4031 141.204L50.3465 142.408C51.7922 147.478 56.7864 150.636 62.0042 149.782L61.37 145.611ZM66.6717 138.833L62.4679 139.226C62.5557 140.299 61.799 141.266 60.7358 141.44L61.37 145.611L62.0042 149.782C67.4498 148.89 71.3254 143.935 70.8755 138.44L66.6717 138.833ZM54.8752 103.959L55.2197 108.167C57.7988 107.926 60.0609 109.824 60.2722 112.405L64.476 112.012L68.6798 111.619C68.088 104.389 61.7532 99.0759 54.5307 99.7512L54.8752 103.959ZM54.8752 103.959L54.5307 99.7512C46.2874 100.522 40.7175 108.642 42.983 116.587L47.0396 115.383L51.0962 114.179C50.2872 111.342 52.2761 108.443 55.2197 108.167L54.8752 103.959Z\" fill=\"{ink}\"/></g>",
   "head": "<path d=\"M64.6078 106.328C63.4548 95.2388 65.0383 84.549 68.7873 74.8928C74.4497 60.3082 85.052 48.0811 98.6268 40.3941C108.42 34.8483 119.761 31.6656 131.91 31.6656C144.059 31.6656 155.4 34.8483 165.194 40.3941C179.526 48.5099 190.545 61.6865 195.934 77.3551C199.03 86.3532 200.269 96.1731 199.213 106.328L192.941 166.648C189.691 197.911 163.342 221.662 131.91 221.662C100.479 221.662 78.3518 197.911 75.1013 166.648L64.6078 106.328Z\" fill=\"{skin}\" {L} stroke=\"{ink}\"/>",
   "brows": "<path d=\"M80.1371 102.851L83.4286 99.0743C93.0747 88.0054 110.149 87.5418 120.377 98.071\" {L} stroke=\"{brow}\"/><path d=\"M146.827 97.3928L151.012 94.6385C163.276 86.5668 179.847 90.7056 186.872 103.595\" {L} stroke=\"{brow}\"/>",
   "nose": "<path d=\"M135.11 151.996H141.896C148.014 151.996 152.102 145.693 149.606 140.107L145.014 129.83L137.485 111.886\" {L} stroke=\"{ink}\"/>",
   "mouth": "<path d=\"M163.607 167.183C163.607 181.305 150.139 192.753 133.525 192.753C116.91 192.753 103.442 181.305 103.442 167.183H163.607Z\" {L} stroke=\"{ink}\"/>",
   "eyes": "<circle cx=\"105.803\" cy=\"115.71\" r=\"6.66335\" fill=\"{eye}\"/><circle cx=\"161.944\" cy=\"115.71\" r=\"6.66335\" fill=\"{eye}\"/>",
   "eyesWide": "<circle cx=\"97.3554\" cy=\"115.71\" r=\"6.66335\" fill=\"{eye}\"/><circle cx=\"166.164\" cy=\"115.71\" r=\"6.66335\" fill=\"{eye}\"/>",
   "collar": "<rect width=\"27.4857\" height=\"72.1811\" rx=\"4.22215\" transform=\"matrix(0.617558 0.786525 -0.744503 0.667619 186.805 212.734)\" fill=\"{shirt}\" stroke=\"{ink}\" {L}/><rect width=\"27.4857\" height=\"72.1811\" rx=\"4.22215\" transform=\"matrix(0.617558 -0.786525 0.744504 0.667619 66.4033 239.102)\" fill=\"{shirt}\" stroke=\"{ink}\" {L}/>",
   "crew": "<g><path d=\"M76.8003 231.417C76.8003 227.962 80.8883 225.53 83.9207 227.024C92.9122 231.456 109.787 238.018 130.888 238.018C152.289 238.018 169.343 231.268 178.234 226.836C181.264 225.326 184.975 227.276 184.975 230.56L184.975 271.246C184.975 273.676 182.909 275.734 180.468 275.734H80.7556C78.5306 275.734 76.8003 274.011 76.8003 271.795L76.8003 231.417Z\" fill=\"{shirt}\"/><path d=\"M76.8003 271.795L72.5691 272.07L76.8003 271.795ZM184.975 271.246L189.206 270.971L184.975 271.246ZM184.975 230.56L180.744 230.835L184.975 230.56ZM184.975 230.56L180.744 230.835L180.744 271.521L184.975 271.246L189.206 270.971L189.206 230.286L184.975 230.56ZM180.468 275.734L180.744 271.521H81.0314L80.7556 275.734L80.4798 279.947H180.193L180.468 275.734ZM76.8003 271.795L81.0314 271.521L81.0314 231.143L76.8003 231.417L72.5691 231.692L72.5691 272.07L76.8003 271.795ZM83.9207 227.024L81.8495 230.825C91.1655 235.417 108.664 242.231 130.612 242.231L130.888 238.018L131.164 233.804C110.91 233.804 94.6589 227.496 85.992 223.224L83.9207 227.024ZM130.888 238.018L130.612 242.231C152.893 242.231 170.638 235.21 179.927 230.58L178.234 226.836L176.542 223.093C168.049 227.326 151.685 233.804 131.164 233.804L130.888 238.018ZM80.7556 275.734L81.0314 271.521H81.0314L76.8003 271.795L72.5691 272.07C72.5691 276.501 76.0299 279.947 80.4798 279.947L80.7556 275.734ZM184.975 271.246L180.744 271.521L180.744 271.521L180.468 275.734L180.193 279.947C185.073 279.947 189.206 275.831 189.206 270.971L184.975 271.246ZM184.975 230.56L189.206 230.286C189.207 223.66 182.074 220.336 176.542 223.093L178.234 226.836L179.927 230.58C180.036 230.525 180.269 230.486 180.533 230.63C180.65 230.694 180.71 230.763 180.732 230.797C180.746 230.819 180.744 230.822 180.744 230.835L184.975 230.56ZM76.8003 231.417L81.0314 231.143C81.0314 231.129 81.0292 231.132 81.0409 231.113C81.0628 231.078 81.1272 230.998 81.2553 230.92C81.5463 230.743 81.766 230.784 81.8495 230.825L83.9207 227.024L85.992 223.224C80.4209 220.478 72.5691 224.707 72.5691 231.692L76.8003 231.417Z\" fill=\"{ink}\"/></g>",
   "frame": "<path d=\"M206.888 100.276L191.391 109.393L138.907 103.665C134.34 103.166 129.732 103.166 125.165 103.665L71.7227 109.497L57.002 98.6925\" {L} stroke=\"{frame}\"/>",
   "squareLens": "<g><use href=\"#stroke0_{U}\" fill=\"{lens}\"/><mask id=\"stroke1_{U}\" fill=\"#fff\"><use href=\"#stroke0_{U}\"/></mask><path d=\"M75.0265 92.7766L75.6262 101.2L116.732 98.3762L116.132 89.9532L115.532 81.5302L74.4269 84.3536L75.0265 92.7766ZM125.177 98.5194L116.732 98.3762L116.506 113.962L124.95 114.106L133.395 114.249L133.621 98.6627L125.177 98.5194ZM69.7161 117.9L78.0585 116.603L75.6262 101.2L67.2838 102.496L58.9414 103.792L61.3738 119.196L69.7161 117.9ZM99.1376 141.348L98.538 132.925C88.5213 133.613 79.6249 126.523 78.0585 116.603L69.7161 117.9L61.3738 119.196C64.308 137.778 80.9733 151.06 99.7372 149.771L99.1376 141.348ZM124.95 114.106L116.506 113.962C116.36 124 108.555 132.237 98.538 132.925L99.1376 141.348L99.7372 149.771C118.501 148.482 133.122 133.051 133.395 114.249L124.95 114.106ZM116.132 89.9532L116.732 98.3762V98.3762L125.177 98.5194L133.621 98.6627C133.765 88.7691 125.406 80.852 115.532 81.5302L116.132 89.9532ZM75.0265 92.7766L74.4269 84.3536C64.5534 85.0318 57.3974 94.0145 58.9414 103.792L67.2838 102.496L75.6262 101.2L75.6262 101.2L75.0265 92.7766Z\" fill=\"{frame}\" mask=\"url(#stroke1_{U})\"/></g><g><use href=\"#stroke2_{U}\" fill=\"{lens}\"/><mask id=\"stroke3_{U}\" fill=\"#fff\"><use href=\"#stroke2_{U}\"/></mask><path d=\"M147.394 89.9533L146.794 98.3763L187.9 101.2L188.499 92.7767L189.099 84.3537L147.994 81.5303L147.394 89.9533ZM196.242 102.496L187.9 101.2L185.467 116.603L193.81 117.9L202.152 119.196L204.585 103.792L196.242 102.496ZM138.576 114.106L147.02 113.963L146.794 98.3763L138.349 98.5195L129.905 98.6628L130.131 114.249L138.576 114.106ZM164.388 141.348L164.988 132.925C154.971 132.237 147.166 124 147.02 113.963L138.576 114.106L130.131 114.249C130.404 133.051 145.025 148.482 163.789 149.771L164.388 141.348ZM193.81 117.9L185.467 116.603C183.901 126.523 175.005 133.613 164.988 132.925L164.388 141.348L163.789 149.771C182.553 151.06 199.218 137.778 202.152 119.196L193.81 117.9ZM188.499 92.7767L187.9 101.2V101.2L196.242 102.496L204.585 103.792C206.129 94.0146 198.973 85.0319 189.099 84.3537L188.499 92.7767ZM147.394 89.9533L147.994 81.5303C138.12 80.8521 129.761 88.7692 129.905 98.6628L138.349 98.5195L146.794 98.3763L146.794 98.3763L147.394 89.9533Z\" fill=\"{frame}\" mask=\"url(#stroke3_{U})\"/></g>",
   "squareDefs": "<path id=\"stroke0_{U}\" d=\"M67.2838 102.496C66.5118 97.607 70.0898 93.1157 75.0265 92.7766L116.132 89.9532C121.069 89.6141 125.248 93.5726 125.177 98.5194L124.95 114.106C124.741 128.525 113.528 140.36 99.1376 141.348C84.7473 142.336 71.9664 132.15 69.7161 117.9L67.2838 102.496Z\"/><path id=\"stroke2_{U}\" d=\"M138.349 98.5195C138.278 93.5727 142.457 89.6142 147.394 89.9533L188.499 92.7767C193.436 93.1158 197.014 97.6071 196.242 102.496L193.81 117.9C191.56 132.15 178.779 142.336 164.388 141.348C149.998 140.36 138.785 128.525 138.576 114.106L138.349 98.5195Z\"/>",
   "roundLens": "<g><use href=\"#stroke0_{U}\" fill=\"{lens}\"/><mask id=\"stroke1_{U}\" fill=\"#fff\"><use href=\"#stroke0_{U}\"/></mask><path d=\"M124.914 116.61L116.469 116.467L124.914 116.61ZM93.0805 91.5365L93.6801 99.9595L98.6783 99.6162L98.0787 91.1932L97.4791 82.7703L92.4809 83.1136L93.0805 91.5365ZM101.637 141.176L101.037 132.753L96.0392 133.097L96.6388 141.52L97.2384 149.943L102.237 149.599L101.637 141.176ZM96.6388 141.52L96.0392 133.097C87.4359 133.688 79.7949 127.598 78.4496 119.078L70.1072 120.374L61.7648 121.671C64.478 138.853 79.888 151.134 97.2384 149.943L96.6388 141.52ZM124.914 116.61L116.469 116.467C116.344 125.087 109.641 132.162 101.037 132.753L101.637 141.176L102.237 149.599C119.587 148.408 133.107 134.139 133.359 116.753L124.914 116.61ZM98.0787 91.1932L98.6783 99.6162C108.389 98.9492 116.611 106.736 116.469 116.467L124.914 116.61L133.359 116.753C133.644 97.1289 117.063 81.4251 97.4791 82.7703L98.0787 91.1932ZM93.0805 91.5365L92.4809 83.1136C72.8965 84.4587 58.7023 102.276 61.7648 121.671L70.1072 120.374L78.4496 119.078C76.9311 109.461 83.9692 100.627 93.6801 99.9595L93.0805 91.5365Z\" fill=\"{frame}\" mask=\"url(#stroke1_{U})\"/></g><g><use href=\"#stroke2_{U}\" fill=\"{lens}\"/><mask id=\"stroke3_{U}\" fill=\"#fff\"><use href=\"#stroke2_{U}\"/></mask><path d=\"M193.419 120.374L185.077 119.078L193.419 120.374ZM165.448 91.193L164.848 99.6159L169.846 99.9592L170.446 91.5363L171.046 83.1133L166.048 82.77L165.448 91.193ZM166.888 141.519L167.487 133.096L162.489 132.753L161.89 141.176L161.29 149.599L166.288 149.942L166.888 141.519ZM161.89 141.176L162.489 132.753C153.886 132.162 147.182 125.087 147.057 116.466L138.612 116.61L130.167 116.753C130.42 134.139 143.94 148.407 161.29 149.599L161.89 141.176ZM193.419 120.374L185.077 119.078C183.732 127.598 176.091 133.687 167.487 133.096L166.888 141.519L166.288 149.942C183.639 151.134 199.049 138.853 201.762 121.671L193.419 120.374ZM170.446 91.5363L169.846 99.9592C179.557 100.626 186.596 109.461 185.077 119.078L193.419 120.374L201.762 121.671C204.824 102.276 190.63 84.4585 171.046 83.1133L170.446 91.5363ZM165.448 91.193L166.048 82.77C146.463 81.4248 129.883 97.1286 130.167 116.753L138.612 116.61L147.057 116.466C146.916 106.736 155.137 98.9489 164.848 99.6159L165.448 91.193Z\" fill=\"{frame}\" mask=\"url(#stroke3_{U})\"/></g>",
   "roundDefs": "<path id=\"stroke0_{U}\" d=\"M70.1072 120.374C67.8167 105.869 78.4328 92.5426 93.0805 91.5365L98.0787 91.1932C112.726 90.1871 125.127 101.932 124.914 116.61C124.726 129.613 114.614 140.285 101.637 141.176L96.6388 141.52C83.662 142.411 72.1365 133.225 70.1072 120.374Z\"/><path id=\"stroke2_{U}\" d=\"M138.612 116.61C138.399 101.932 150.8 90.1869 165.448 91.193L170.446 91.5363C185.094 92.5424 195.71 105.869 193.419 120.374C191.39 133.225 179.865 142.411 166.888 141.519L161.89 141.176C148.913 140.285 138.801 129.613 138.612 116.61Z\"/>",
   "cups": "<g><path d=\"M204.074 97.5481C204.832 89.8275 211.717 84.2689 219.424 85.1551C227.172 86.046 232.77 93.1062 231.871 100.852L225.407 156.513C224.558 163.819 218.023 169.034 210.71 168.24C203.291 167.434 197.864 160.754 198.594 153.326L204.074 97.5481Z\" fill=\"{hat}\"/><path d=\"M210.71 168.24L211.118 164.037L210.71 168.24ZM231.871 100.852L227.682 100.317L231.871 100.852ZM231.871 100.852L227.682 100.317L221.218 155.978L225.407 156.513L229.595 157.049L236.059 101.388L231.871 100.852ZM198.594 153.326L202.791 153.787L208.27 98.0094L204.074 97.5481L199.877 97.0869L194.397 152.865L198.594 153.326ZM210.71 168.24L211.118 164.037C206.019 163.483 202.289 158.892 202.791 153.787L198.594 153.326L194.397 152.865C193.439 162.616 200.564 171.385 210.303 172.443L210.71 168.24ZM225.407 156.513L221.218 155.978C220.635 160.999 216.144 164.583 211.118 164.037L210.71 168.24L210.303 172.443C219.903 173.485 228.482 166.64 229.595 157.049L225.407 156.513ZM219.424 85.1551L218.99 89.3549C224.401 89.977 228.31 94.9074 227.682 100.317L231.871 100.852L236.059 101.388C237.23 91.305 229.943 82.1149 219.857 80.9553L219.424 85.1551ZM219.424 85.1551L219.857 80.9553C209.826 79.8018 200.864 87.0373 199.877 97.0869L204.074 97.5481L208.27 98.0094C208.8 92.6178 213.608 88.736 218.99 89.3549L219.424 85.1551Z\" fill=\"{hat}\"/></g><g><path d=\"M32.9443 108.191C31.2489 99.551 36.9221 91.2625 45.5896 89.7165C54.3105 88.161 62.6998 94.0275 64.2299 102.751L73.2293 154.061C74.6733 162.294 69.2501 170.093 61.029 171.606C52.6913 173.141 44.6097 167.641 42.9771 159.321L32.9443 108.191Z\" fill=\"{hat}\"/><path d=\"M61.029 171.606L60.2166 167.463L61.029 171.606ZM64.2299 102.751L60.0624 103.433L69.0618 154.742L73.2293 154.061L77.3968 153.379L68.3974 102.07L64.2299 102.751ZM42.9771 159.321L47.1291 158.556L37.0963 107.426L32.9443 108.191L28.7923 108.956L38.8251 160.086L42.9771 159.321ZM61.029 171.606L60.2166 167.463C54.1718 168.576 48.3127 164.588 47.1291 158.556L42.9771 159.321L38.8251 160.086C40.9067 170.694 51.2108 177.707 61.8413 175.75L61.029 171.606ZM73.2293 154.061L69.0618 154.742C70.1087 160.711 66.1769 166.366 60.2166 167.463L61.029 171.606L61.8413 175.75C72.3232 173.82 79.2379 163.876 77.3968 153.379L73.2293 154.061ZM45.5896 89.7165L46.379 93.8642C52.7807 92.7224 58.9392 97.0288 60.0624 103.433L64.2299 102.751L68.3974 102.07C66.4604 91.0262 55.8402 83.5996 44.8003 85.5688L45.5896 89.7165ZM45.5896 89.7165L44.8003 85.5688C33.8279 87.526 26.6461 98.0185 28.7923 108.956L32.9443 108.191L37.0963 107.426C35.8517 101.084 40.0163 94.9991 46.379 93.8642L45.5896 89.7165Z\" fill=\"{hat}\"/></g>",
   "band": "<path d=\"M216.208 100.527H205.058C206.205 90.0746 204.859 79.9679 201.495 70.7071C195.637 54.5809 183.661 41.0195 168.085 32.6667C157.441 26.959 145.116 23.6833 131.912 23.6833C118.708 23.6833 106.382 26.959 95.7385 32.6667C80.9851 40.5782 69.4622 53.1623 63.3082 68.1728C59.2338 78.1111 57.5128 89.113 58.7659 100.527H47.5912\" {L} stroke=\"{hat}\"/>",
   "dog": "<g><g><path d=\"M90.475 198.086H174.195L186.861 282.453H77.8086L90.475 198.086Z\" fill=\"{fur}\"/><mask id=\"stroke0_{U}\" fill=\"#fff\"><path d=\"M90.475 198.086H174.195L186.861 282.453H77.8086L90.475 198.086Z\"/></mask><path d=\"M90.475 198.086H174.195L186.861 282.453H77.8086L90.475 198.086Z\" stroke-width=\"16.8886\" stroke=\"{ink}\" mask=\"url(#stroke0_{U})\"/></g><rect x=\"104.294\" y=\"154.026\" width=\"56.5314\" height=\"74.3288\" rx=\"28.2657\" fill=\"{fur}\" {L} stroke=\"{ink}\"/><path d=\"M199.734 102.728C199.734 73.4785 167.578 49.7672 138.329 49.7672H125.239C95.9895 49.7672 63.8339 73.4785 63.8339 102.728V147.35C63.8339 151.955 67.5673 155.689 72.1727 155.689C76.0722 155.689 79.4511 158.391 80.3078 162.195L87.6294 194.708C91.7986 213.221 114.093 220.747 128.629 208.547L129.499 207.816C130.62 206.876 132.254 206.875 133.376 207.813C148.148 220.174 170.764 212.18 174.487 193.282L180.339 163.586C181.243 158.997 185.267 155.689 189.944 155.689C195.351 155.689 199.734 151.305 199.734 145.899V102.728Z\" fill=\"{fur}\" {L} stroke=\"{ink}\"/><circle cx=\"106.631\" cy=\"106.656\" r=\"8.96731\" fill=\"{ink}\" stroke-width=\"8.44429\" stroke=\"white\"/><circle cx=\"153.154\" cy=\"106.656\" r=\"8.96731\" fill=\"{ink}\" stroke-width=\"8.44429\" stroke=\"white\"/><g><use href=\"#stroke1_{U}\" fill=\"{fur}\"/><mask id=\"stroke2_{U}\" fill=\"#fff\"><use href=\"#stroke1_{U}\"/></mask><path d=\"M183.106 124.336C183.106 110.381 176.912 84.9058 172.33 67.972C169.904 59.0039 175.738 49.7791 184.922 48.3738C189.914 47.6097 194.961 49.3681 198.398 53.0691L223.854 80.4804C231.913 89.1581 237.179 100.056 238.971 111.763L241.545 128.584C243.222 139.545 240.028 150.692 232.801 159.101L204.644 191.86C193.02 205.385 170.539 193.859 174.311 176.429C179.117 154.225 183.106 133.142 183.106 124.336Z\" stroke-width=\"16.8886\" stroke=\"{ink}\" mask=\"url(#stroke2_{U})\"/></g><g><use href=\"#stroke3_{U}\" fill=\"{fur}\"/><mask id=\"stroke4_{U}\" fill=\"#fff\"><use href=\"#stroke3_{U}\"/></mask><path d=\"M78.6577 124.336C78.6577 110.381 84.852 84.9058 89.4334 67.972C91.8598 59.0039 86.0254 49.7791 76.8417 48.3738C71.8491 47.6097 66.8022 49.3681 63.3653 53.0691L37.9094 80.4804C29.8507 89.1581 24.5844 100.056 22.793 111.763L20.2187 128.584C18.5414 139.545 21.7354 150.692 28.963 159.101L57.1193 191.86C68.7432 205.385 91.2249 193.859 87.4526 176.429C82.6468 154.225 78.6577 133.142 78.6577 124.336Z\" stroke-width=\"16.8886\" stroke=\"{ink}\" mask=\"url(#stroke4_{U})\"/></g><path d=\"M152.073 172.91C152.073 167.839 147.962 163.728 142.891 163.728H120.694C115.623 163.728 111.512 167.839 111.512 172.91V178.809C111.512 180.622 112.982 182.092 114.795 182.092C116.609 182.092 118.078 183.562 118.078 185.375V190.23C118.078 194.724 121.722 198.368 126.216 198.368H137.378C141.873 198.368 145.517 194.724 145.517 190.23V185.37C145.517 183.56 146.984 182.092 148.795 182.092C150.605 182.092 152.073 180.624 152.073 178.814V172.91Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"{pink}\" {L} stroke=\"{ink}\"/></g>",
   "dogDefs": "<path id=\"stroke1_{U}\" d=\"M198.398 53.0691C194.961 49.3681 189.914 47.6097 184.922 48.3738C175.738 49.7791 169.904 59.0039 172.33 67.972C176.912 84.9058 183.106 110.381 183.106 124.336C183.106 133.142 179.117 154.225 174.311 176.429C170.539 193.859 193.02 205.385 204.644 191.86L232.801 159.101C240.028 150.692 243.222 139.545 241.545 128.584L238.971 111.763C237.179 100.056 231.913 89.1581 223.854 80.4804L198.398 53.0691Z\"/><path id=\"stroke3_{U}\" d=\"M63.3653 53.0691C66.8022 49.3681 71.8491 47.6097 76.8417 48.3738C86.0254 49.7791 91.8598 59.0039 89.4334 67.972C84.852 84.9058 78.6577 110.381 78.6577 124.336C78.6577 133.142 82.6468 154.225 87.4526 176.429C91.2249 193.859 68.7432 205.385 57.1193 191.86L28.963 159.101C21.7354 150.692 18.5414 139.545 20.2188 128.584L22.793 111.763C24.5844 100.056 29.8507 89.1581 37.9094 80.4804L63.3653 53.0691Z\"/>",
   "dogCollar": "<g><path d=\"M76.7999 244.085C76.7999 240.63 80.888 238.197 83.9204 239.692C92.9118 244.124 109.787 250.685 130.887 250.685C152.289 250.685 169.343 243.936 178.234 239.504C181.264 237.994 184.975 239.943 184.975 243.228L184.975 283.914C184.975 286.343 182.908 288.401 180.468 288.401H80.7553C78.5303 288.401 76.7999 286.678 76.7999 284.463L76.7999 244.085Z\" fill=\"{skin}\"/><path d=\"M76.7999 284.463L72.5688 284.738L76.7999 284.463ZM184.975 283.914L189.206 283.639L184.975 283.914ZM184.975 243.228L180.744 243.503L184.975 243.228ZM184.975 243.228L180.744 243.503L180.744 284.188L184.975 283.914L189.206 283.639L189.206 242.953L184.975 243.228ZM180.468 288.401L180.744 284.188H81.0311L80.7553 288.401L80.4795 292.615H180.192L180.468 288.401ZM76.7999 284.463L81.0311 284.188L81.0311 243.81L76.7999 244.085L72.5688 244.36L72.5688 284.738L76.7999 284.463ZM83.9204 239.692L81.8491 243.492C91.1652 248.084 108.664 254.898 130.612 254.898L130.887 250.685L131.163 246.472C110.909 246.472 94.6585 240.163 85.9916 235.892L83.9204 239.692ZM130.887 250.685L130.612 254.898C152.893 254.898 170.638 247.877 179.926 243.247L178.234 239.504L176.542 235.76C168.049 239.994 151.685 246.472 131.163 246.472L130.887 250.685ZM80.7553 288.401L81.0311 284.188H81.0311L76.7999 284.463L72.5688 284.738C72.5688 289.169 76.0295 292.615 80.4795 292.615L80.7553 288.401ZM184.975 283.914L180.744 284.188L180.744 284.188L180.468 288.401L180.192 292.615C185.072 292.615 189.206 288.498 189.206 283.639L184.975 283.914ZM184.975 243.228L189.206 242.953C189.206 236.327 182.074 233.003 176.542 235.76L178.234 239.504L179.926 243.247C180.035 243.193 180.268 243.154 180.533 243.298C180.65 243.361 180.709 243.431 180.731 243.465C180.745 243.487 180.744 243.49 180.744 243.503L184.975 243.228ZM76.7999 244.085L81.0311 243.81C81.0311 243.796 81.0288 243.799 81.0405 243.781C81.0624 243.745 81.1268 243.666 81.255 243.588C81.5459 243.411 81.7656 243.451 81.8491 243.492L83.9204 239.692L85.9916 235.892C80.4205 233.146 72.5688 237.375 72.5688 244.36L76.7999 244.085Z\" fill=\"{shirt}\"/></g>"
  };

  // Beanie and cap come from the Face page's larger 379px frames: scale(.668414) maps them onto this 253px circle.
  const HAT = (w = '12.6333') => `stroke-width="${w}" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"`;
  PARTS.beanie = '<g transform="scale(.668414)">' +
    `<path d="M97.412 132.231C124.365 109.194 159.151 95.3167 197.127 95.3167C235.343 95.3167 270.33 109.371 297.353 132.67C296.432 126.853 295.011 121.19 293.133 115.729C285.069 92.2876 268.584 72.5744 247.142 60.4326C232.49 52.1356 215.523 47.374 197.347 47.374C179.171 47.374 162.205 52.1356 147.553 60.4326C127.244 71.9329 111.382 90.2256 102.91 112.045C100.407 118.494 98.5486 125.25 97.412 132.231Z" fill="{hat}" ${HAT()} stroke="{hat}"/>` +
    `<path d="M293.133 112.729C295.011 118.19 296.433 123.853 297.354 129.67C270.33 106.371 235.344 92.3167 197.127 92.3167C159.151 92.3167 124.365 106.194 97.4124 129.231C98.549 122.25 100.407 115.494 102.911 109.045" ${HAT('45.26')} stroke="{hat}"/>` +
    `<path d="M293.133 112.729C295.011 118.19 296.433 123.853 297.354 129.67C270.33 106.371 235.344 92.3167 197.127 92.3167C159.151 92.3167 124.365 106.194 97.4124 129.231C98.549 122.25 100.407 115.494 102.911 109.045" ${HAT('32.63')} stroke="{hat}"/>` +
    '</g>';
  PARTS.cap = '<g transform="scale(.668414)">' +
    `<path d="M91.3979 149.883C119.808 124.604 156.741 109.329 197.115 109.329C237.719 109.329 274.843 124.779 303.318 150.318C302.837 139.946 300.905 129.921 297.717 120.463C289.267 95.3983 271.994 74.3199 249.525 61.3372C234.172 52.4656 216.393 47.3743 197.347 47.3743C178.301 47.3743 160.523 52.4656 145.169 61.3372C123.888 73.634 107.267 93.1935 98.3904 116.524C94.4085 126.99 91.9849 138.214 91.3979 149.883Z" fill="{hat}" ${HAT()} stroke="{hat}"/>` +
    `<path d="M197.135 110.317C170.164 110.317 145.459 121.091 126.317 138.976V113.317C126.317 113.317 148.817 90.3167 197.317 90.3167C245.817 90.3167 268.317 113.317 268.317 113.317V139.317C249.125 121.228 224.277 110.317 197.135 110.317Z" fill="{hat}" ${HAT()} stroke="{hat}"/>` +
    '</g>';

  // Colors from the illustrations themselves.
  const SWATCHES = [
    ['#00010F', 'Ink'], ['#0094FF', 'Blue'], ['#24B300', 'Green'], ['#FFD600', 'Yellow'],
    ['#FF7700', 'Orange'], ['#EA2323', 'Red'], ['#FFB6C1', 'Pink'], ['#6522F2', 'Purple']
  ];
  const ROWS = [
    { key: 'who', label: 'Who', options: [['braden', 'Braden'], ['dog', 'The dog']] },
    // One accessory at a time: glasses and hats don't fit together on this face.
    { key: 'acc', label: 'Accessories', braden: true, color: 'tint',
      options: [['none', 'None'], ['shades', 'Shades'], ['roundShades', 'Round shades'], ['specs', 'Specs'], ['roundSpecs', 'Round specs'],
        ['beanie', 'Beanie'], ['cap', 'Cap'], ['phones', 'Headphones']] },
    { key: 'top', label: 'Top', braden: true, color: 'shirt', options: [['collar', 'Collar'], ['crew', 'Crew neck']] },
    { key: 'dogTop', label: 'Collar', dog: true, color: 'shirt' }
  ];
  // The default is the avatar already on the site: ink lines, gray brows. Any pick in the dresser switches
  // to color (yellow brows, blue eyes). The ring is always black. Start over goes back to ink. The backdrop follows the site's
  // light/dark theme: white by day, the site's dark navy at night.
  const DEFAULT = { who: 'braden', acc: 'none', top: 'collar', ink: true,
    tint: '#0094FF', shirt: '#FF7700' };
  const KEY = 'bp-avatar';
  const INK = '#00010F';
  const L = 'stroke-width="8.44429" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"';
  const CIRCLE = 'x="4.22217" y="4.22217" width="253.329" height="253.329" rx="126.664"';

  const load = () => { try { const { bg, ...s } = JSON.parse(sessionStorage.getItem(KEY)) || {}; return { ...DEFAULT, ...s }; } catch { return { ...DEFAULT }; } };
  const save = s => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const isDefault = s => Object.keys(DEFAULT).every(k => s[k] === DEFAULT[k]);

  const isGlasses = a => /shades|specs/i.test(a);
  let uid = 0;
  function palette(s) {
    const ink = s.ink;
    return {
      U: 'bp' + (++uid), L, ink: INK, skin: '#fff',
      brow: ink ? '#909090' : '#FFD600', eye: ink ? INK : '#0D2ED1',
      frame: ink ? INK : s.tint, hat: ink ? INK : s.tint, shirt: ink ? INK : s.shirt,
      fur: ink ? '#fff' : '#B8860B', pink: ink ? '#fff' : '#FFC0CB',
      lens: /shades/i.test(s.acc) ? INK : '#fff'
    };
  }
  function render(s, thumb) {
    const c = palette(s);
    const fill = str => str.replace(/\{(\w+)\}/g, (m, k) => c[k] ?? m);
    let defs = '', body = '';
    if (s.who === 'dog') {
      defs = PARTS.dogDefs;
      body = PARTS.dog + PARTS.dogCollar;
    } else {
      const a = s.acc, glasses = isGlasses(a), round = /^round/.test(a), shades = /shades/i.test(a);
      if (glasses) defs = round ? PARTS.roundDefs : PARTS.squareDefs;
      body = PARTS.neck + (a === 'phones' ? '' : PARTS.ears) + PARTS.head +
        (glasses ? '' : PARTS.brows) + PARTS.mouth +
        (glasses ? PARTS.frame + (round ? PARTS.roundLens : PARTS.squareLens) : '') +
        (shades ? '' : glasses ? PARTS.eyesWide : PARTS.eyes) + PARTS.nose +
        (a === 'beanie' || a === 'cap' ? PARTS[a] : '') +
        (s.top === 'crew' ? PARTS.crew : PARTS.collar) +
        (a === 'phones' ? PARTS.cups + PARTS.band : '');
    }
    const bg = document.documentElement.dataset.theme === 'dark' ? '#0b1120' : '#fff';
    // Thumbnails drop the backdrop and ring and crop to the part that changes.
    return fill(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${thumb || '0 0 262 262'}" fill="none" aria-hidden="true" focusable="false">` +
      `<defs><clipPath id="clip0_{U}"><rect ${CIRCLE} fill="#fff"/></clipPath>${defs}</defs>` +
      `<g clip-path="url(#clip0_{U})">${thumb ? '' : `<rect ${CIRCLE} fill="${bg}"/>`}${body}</g>` +
      (thumb ? '' : `<rect ${CIRCLE} stroke="${INK}" {L}/>`) + `</svg>`);
  }

  // Tray icons: just the item, cropped tight (Who shows the faces).
  const ICON_VIEW = { glasses: '50 80 164 66', phones: '14 10 234 172', beanie: '44 20 176 92', cap: '50 22 164 92',
    collar: '56 198 160 98', crew: '66 214 132 66' };
  function icon(s, key, value) {
    if (key === 'who') return render({ ...s, ink: false, who: value }, '16 18 230 230');
    if (value === 'none') return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke="#94a3b8" stroke-width="2"/><path d="M7 17 17 7" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>';
    const c = palette({ ...s, ink: false, [key]: value });
    let defs = '', body, view;
    if (isGlasses(value)) {
      const round = /^round/.test(value);
      defs = round ? PARTS.roundDefs : PARTS.squareDefs;
      body = PARTS.frame + (round ? PARTS.roundLens : PARTS.squareLens);
      view = ICON_VIEW.glasses;
    } else if (value === 'phones') { body = PARTS.cups + PARTS.band; view = ICON_VIEW.phones; }
    else if (value === 'crew') { body = PARTS.crew; view = ICON_VIEW.crew; }
    else if (value === 'collar') { body = PARTS.collar; view = ICON_VIEW.collar; }
    else { body = PARTS[value]; view = ICON_VIEW[value]; }
    const fill = str => str.replace(/\{(\w+)\}/g, (m, k) => c[k] ?? m);
    return fill(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" fill="none" aria-hidden="true" focusable="false"><defs>${defs}</defs>${body}</svg>`);
  }

  let state = load();

  // Header: the avatar gets a little ink bar of three icons: home, dress me up, and shuffle. It slides out on
  // hover or keyboard focus; a tap (or click) on the avatar pins it open, for touch screens. The name still goes home.
  const ICON = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const HOME = ICON('M4 11.5 12 5l8 6.5M6.5 9.8V19h11V9.8M10 19v-5h4v5');
  const PENCIL = ICON('M5 19l1-4L16.5 4.5l3 3L9 18zM14.5 6.5l3 3');
  const SHUFFLE = ICON('M4 7h2.5c4.5 0 6.5 10 11 10H20M4 17h2.5c1.6 0 2.8-1.3 3.8-3M13.7 10c1-1.7 2.2-3 3.8-3H20M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5');
  const avatars = [], wraps = [];
  document.querySelectorAll('.site-home').forEach((home, i) => {
    const img = home.querySelector('img');
    if (!img) return;
    const brand = document.createElement('div');
    brand.className = 'site-brand';
    const wrap = document.createElement('div');
    wrap.className = 'avatar-wrap';
    wrap.innerHTML =
      `<button type="button" class="avatar-button" aria-label="Avatar menu" aria-expanded="false" aria-controls="avatar-menu-${i}">` +
        `<span class="avatar-face"></span></button>` +
      `<div class="avatar-menu" id="avatar-menu-${i}" role="group" aria-label="Avatar">` +
        `<a class="avatar-tool" href="${home.getAttribute('href')}" title="Home" aria-label="Home">${HOME}</a>` +
        `<button type="button" class="avatar-tool" data-tool="edit" title="Dress me up" aria-label="Dress me up" aria-haspopup="dialog">${PENCIL}</button>` +
        `<button type="button" class="avatar-tool" data-tool="shuffle" title="Shuffle my look" aria-label="Shuffle my look">${SHUFFLE}</button>` +
      `</div>`;
    home.before(brand);
    brand.append(wrap, home);
    img.remove();
    const btn = wrap.querySelector('.avatar-button');
    const pin = on => { wrap.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); };
    btn.addEventListener('click', () => pin(!wrap.classList.contains('is-open')));
    wrap.querySelector('[data-tool=edit]').addEventListener('click', () => { pin(false); open(); });
    wrap.querySelector('[data-tool=shuffle]').addEventListener('click', () => { set(shuffle()); wiggle(); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) pin(false); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') { pin(false); btn.focus(); } });
    avatars.push(btn.querySelector('.avatar-face'));
    wraps.push(wrap);
  });
  if (!avatars.length) return;

  let favicon;
  function wear() {
    const svg = render(state);
    avatars.forEach(a => { a.innerHTML = svg; });
    if (isDefault(state)) { favicon?.remove(); favicon = null; return; }
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      favicon.type = 'image/svg+xml';
      document.head.append(favicon);
    }
    favicon.href = 'data:image/svg+xml,' + encodeURIComponent(render(state));
  }
  wear();
  // Re-dress when the theme flips, so the backdrop keeps up.
  new MutationObserver(() => { wear(); if (dialog?.open) sync(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // The dresser: a little character-creator screen. You stand in the middle; the arrows cycle whatever tab
  // is open; the tray along the bottom holds the items themselves, not whole faces.
  let dialog, preview, plate, tab = 'acc';
  const ARROW = d => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'dressup';
    dialog.setAttribute('aria-labelledby', 'dressup-title');
    const order = ['acc', 'top', 'dogTop', 'who'].map(k => ROWS.find(r => r.key === k));
    const tabs = order.map(r =>
      `<button type="button" class="dressup-tab" role="tab" id="dressup-tab-${r.key}" aria-controls="dressup-panel-${r.key}" data-tab="${r.key}">${r.label}</button>`).join('');
    const panels = order.map(r => {
      const items = (r.options || []).map(([v, t]) =>
        `<button type="button" class="dressup-item" data-key="${r.key}" data-value="${v}" title="${t}">` +
        `<span class="dressup-icon"></span><span class="dressup-item-label">${t}</span></button>`).join('');
      const sw = r.color ? `<div class="dressup-swatches" role="group" aria-label="${r.key === 'acc' ? 'Accessory' : r.label} color">${SWATCHES.map(([hex, name]) =>
        `<button type="button" class="dressup-swatch" data-color="${r.color}" data-value="${hex}" style="--swatch:${hex}" aria-label="${name}" title="${name}"></button>`).join('')}</div>` : '';
      return `<div class="dressup-panel" role="tabpanel" id="dressup-panel-${r.key}" aria-labelledby="dressup-tab-${r.key}" data-row="${r.key}">` +
        (items ? `<div class="dressup-items">${items}</div>` : '') + sw + `</div>`;
    }).join('');
    dialog.innerHTML =
      `<header class="dressup-titlebar"><h2 id="dressup-title">Dress me up</h2>` +
        `<button type="button" class="dressup-close" data-act="done" aria-label="Close">×</button></header>` +
      `<div class="dressup-stage">` +
        `<button type="button" class="dressup-arrow" data-step="-1" aria-label="Previous">${ARROW('M13 2v14L3 9z')}</button>` +
        `<div class="dressup-figure"><div class="dressup-preview"></div><span class="dressup-floor" aria-hidden="true"></span></div>` +
        `<button type="button" class="dressup-arrow" data-step="1" aria-label="Next">${ARROW('M5 2v14l10-7z')}</button>` +
        `<p class="dressup-plate" aria-live="polite"></p>` +
      `</div>` +
      `<div class="dressup-tabs" role="tablist" aria-label="Wardrobe">${tabs}</div>` +
      `<div class="dressup-tray">${panels}</div>` +
      `<footer class="dressup-actions">` +
        `<button type="button" class="dressup-action" data-act="shuffle">Shuffle</button>` +
        `<button type="button" class="dressup-action" data-act="reset">Start over</button>` +
        `<button type="button" class="dressup-action dressup-done" data-act="done">Wear it <span aria-hidden="true">→</span></button>` +
      `</footer>`;
    document.body.append(dialog);
    preview = dialog.querySelector('.dressup-preview');
    plate = dialog.querySelector('.dressup-plate');
    dialog.addEventListener('click', e => {
      if (e.target === dialog) return dialog.close();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; sync(); }
      else if (b.dataset.step) step(+b.dataset.step);
      else if (b.dataset.key) set({ [b.dataset.key]: b.dataset.value, ink: false });
      else if (b.dataset.color) set({ [b.dataset.color]: b.dataset.value, ink: false });
      else if (b.dataset.act === 'shuffle') set(shuffle());
      else if (b.dataset.act === 'reset') set({ ...DEFAULT });
      else if (b.dataset.act === 'done') dialog.close();
    });
    // Left/right arrow keys cycle too, except on the tabs, where they move between tabs.
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const d = e.key === 'ArrowLeft' ? -1 : 1;
      e.preventDefault();
      if (e.target.closest('.dressup-tabs')) {
        const shown = [...dialog.querySelectorAll('.dressup-tab:not([hidden])')];
        const next = shown[(shown.indexOf(e.target) + d + shown.length) % shown.length];
        tab = next.dataset.tab;
        sync();
        next.focus();
      } else step(d);
    });
  }

  // The arrows cycle the open tab: its options, or its colors when it only has colors (the dog's collar).
  function step(d) {
    const r = ROWS.find(x => x.key === tab);
    if (r.options) {
      const i = r.options.findIndex(([v]) => v === state[r.key]);
      set({ [r.key]: r.options[(i + d + r.options.length) % r.options.length][0], ink: false });
    } else {
      const i = SWATCHES.findIndex(([hex]) => hex === state[r.color]);
      set({ [r.color]: SWATCHES[(i + d + SWATCHES.length) % SWATCHES.length][0], ink: false });
    }
  }

  const pick = a => a[Math.floor(Math.random() * a.length)];
  function shuffle() {
    const hex = () => pick(SWATCHES.slice(1))[0];
    return {
      who: Math.random() < .2 ? 'dog' : 'braden',
      acc: pick(ROWS[1].options)[0], top: pick(['collar', 'crew']),
      ink: false,
      tint: hex(), shirt: hex()
    };
  }

  function set(patch) {
    state = { ...state, ...patch };
    save(state);
    wear();
    if (!dialog) return;
    sync();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      preview.classList.remove('is-pop');
      void preview.offsetWidth;
      preview.classList.add('is-pop');
    }
  }

  const visible = r => !(r.braden && state.who !== 'braden') && !(r.dog && state.who !== 'dog');
  function sync() {
    preview.innerHTML = render(state);
    if (!visible(ROWS.find(r => r.key === tab))) tab = state.who === 'dog' ? 'dogTop' : 'acc';
    const r = ROWS.find(x => x.key === tab);
    const opt = r.options?.find(([v]) => v === state[r.key]);
    plate.textContent = r.key === 'acc' && state.acc === 'none' ? 'No accessory'
      : opt ? opt[1] : `${SWATCHES.find(([hex]) => hex === state[r.color])?.[1] || ''} collar`.trim();
    dialog.querySelectorAll('.dressup-tab').forEach(t => {
      const row = ROWS.find(x => x.key === t.dataset.tab);
      t.hidden = !visible(row);
      t.setAttribute('aria-selected', t.dataset.tab === tab);
      t.tabIndex = t.dataset.tab === tab ? 0 : -1;
    });
    dialog.querySelectorAll('.dressup-panel').forEach(p => {
      p.hidden = p.dataset.row !== tab;
      // Color picks only matter once the thing they color is on.
      const sw = p.querySelector('.dressup-swatches');
      if (sw) sw.hidden = p.dataset.row === 'acc' && state.acc === 'none';
    });
    dialog.querySelectorAll(`.dressup-panel[data-row="${tab}"] .dressup-item`).forEach(b => {
      const { key, value } = b.dataset;
      b.setAttribute('aria-pressed', state[key] === value);
      b.firstChild.innerHTML = icon(state, key, value);
    });
    dialog.querySelectorAll('.dressup-swatch').forEach(b =>
      b.setAttribute('aria-pressed', !state.ink && state[b.dataset.color] === b.dataset.value));
    // On narrow screens the tray scrolls sideways: keep the chosen item in view.
    const on = dialog.querySelector(`.dressup-panel[data-row="${tab}"] .dressup-item[aria-pressed=true]`);
    const row = on?.parentNode;
    if (on && row.scrollWidth > row.clientWidth)
      row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: dialog.open && !still.matches ? 'smooth' : 'auto' });
  }

  function open() {
    if (!dialog) build();
    dialog.showModal();
    sync();
  }


  // The hint: until someone dresses up, the avatar now and then wiggles and tries on a random look for a
  // moment, then wiggles back. Never while hovered, hidden or the dresser is open, and not with reduced motion.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let teases = 0;
  const wiggle = () => avatars.forEach(a => { a.classList.remove('is-wiggle'); void a.offsetWidth; a.classList.add('is-wiggle'); });
  function tease() {
    setTimeout(() => {
      if (!isDefault(state) || still.matches) return;
      if (document.hidden || dialog?.open || wraps.some(w => w.matches(':hover, .is-open') || w.querySelector(':focus-visible'))) return tease();
      const look = render(shuffle());
      wiggle();
      setTimeout(() => avatars.forEach(a => { a.innerHTML = look; }), 200);
      setTimeout(() => {
        if (!isDefault(state)) return;
        wiggle();
        setTimeout(() => { if (isDefault(state)) wear(); }, 200);
      }, 2800);
      if (++teases < 6) tease();
    }, teases ? 14000 : 4000);
  }
  tease();
})();
