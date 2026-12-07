'use strict'

const fs = require('fs')
const path = require('path')

const { INVENTORY_TYPES, MINER_PART_TYPES } = require('./constants')
const { formatAndCapitalize } = require('./utils')
const WrkInventoryRack = require('./worker-base')
const { loadHbmConfig } = require('./hbm')

const GLOBAL_CONFIG_NAME = 'global.config'

class WrkMinerPartRack extends WrkInventoryRack {
  init () {
    super.init()
    this._assertGlobalConfigLoaded()
    this.hbm = loadHbmConfig(this.conf?.globalConfig?.hbm)
  }

  _assertGlobalConfigLoaded () {
    if (this.conf?.globalConfig !== undefined || !this.ctx?.root) return
    const dir = path.join(this.ctx.root, 'config')
    const file = [`${this.ctx.env}.${GLOBAL_CONFIG_NAME}.json`, `${GLOBAL_CONFIG_NAME}.json`]
      .find(name => fs.existsSync(path.join(dir, name)))
    if (file) throw new Error(`ERR_HBM_CONFIG_INVALID: config/${file} could not be read`)
  }

  getThingType () {
    return super.getThingType() + `-${INVENTORY_TYPES.MINER_PART}`
  }

  getThingTags () {
    return [...super.getThingTags(), INVENTORY_TYPES.MINER_PART]
  }

  _validateRegisterThing (data) {
    super._validateRegisterThing(data)
  }

  _generateThingCode (data, seed) {
    const partTypeName = this.getThingType().split('-').pop()
    const partType = Object.values(MINER_PART_TYPES).find(type => type.name === partTypeName)

    if (!partType) {
      throw new Error('ERR_UNKNOWN_PART_TYPE')
    }
    if (!data.info) {
      throw new Error('ERR_PART_INFO_INVALID')
    }
    if (!data.info.parentDeviceModel) {
      throw new Error('ERR_PART_MINER_MODEL_INFO_INVALID')
    }
    if (!data.info.subType) {
      throw new Error('ERR_PART_SUBTYPE_INFO_INVALID')
    }

    const minerModel = data.info.parentDeviceModel.toUpperCase()
    const partSubType = formatAndCapitalize(data.info.subType)
    const last = this._getMaxThingCode()
    const nextCode = (seed ?? (last + 1)).toString().padStart(2, '0')

    return `${partType.prefix}-${minerModel}-${partSubType}-${nextCode}`
  }
}
module.exports = WrkMinerPartRack
