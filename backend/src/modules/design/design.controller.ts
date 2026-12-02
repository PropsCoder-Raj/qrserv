import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser, Public, Role, Roles } from '../../common/decorators';
import {
  DesignAssetType,
  DesignRequestUser,
  DesignService,
} from './design.service';
import { UpdateStoreDesignDto } from './dto/update-store-design.dto';

@ApiTags('Design')
@Controller('api/design')
export class DesignController {
  constructor(private readonly designService: DesignService) {}

  @Public()
  @Get(':restaurantId')
  @ApiOperation({
    summary:
      'Get storefront design configuration for a restaurant (auto-returns Classic defaults if none exists)',
  })
  getDesign(@Param('restaurantId') restaurantId: string) {
    return this.designService.getDesign(restaurantId);
  }

  @Put(':restaurantId')
  @ApiBearerAuth()
  @Roles(Role.SUPER_ADMIN, Role.ORG_ADMIN, Role.RESTAURANT_OWNER)
  @ApiOperation({
    summary: 'Validate and save/publish storefront design configuration',
  })
  upsertDesign(
    @Param('restaurantId') restaurantId: string,
    @Body() updateStoreDesignDto: UpdateStoreDesignDto,
    @CurrentUser() user: DesignRequestUser,
  ) {
    return this.designService.upsertDesign(
      restaurantId,
      updateStoreDesignDto,
      user,
    );
  }

  @Post(':restaurantId/reset')
  @ApiBearerAuth()
  @Roles(Role.SUPER_ADMIN, Role.ORG_ADMIN, Role.RESTAURANT_OWNER)
  @ApiOperation({
    summary: 'Reset storefront design configuration back to Classic defaults',
  })
  resetDesign(
    @Param('restaurantId') restaurantId: string,
    @CurrentUser() user: DesignRequestUser,
  ) {
    return this.designService.resetDesign(restaurantId, user);
  }

  @Post(':restaurantId/assets/:type')
  @ApiBearerAuth()
  @Roles(Role.SUPER_ADMIN, Role.ORG_ADMIN, Role.RESTAURANT_OWNER)
  @ApiOperation({
    summary:
      'Upload a storefront logo or background image (type: logo | background). Attach it by saving the design.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  uploadAsset(
    @Param('restaurantId') restaurantId: string,
    @Param('type') type: string,
    @UploadedFile() file: any,
    @CurrentUser() user: DesignRequestUser,
  ) {
    if (type !== 'logo' && type !== 'background') {
      throw new BadRequestException('type must be "logo" or "background"');
    }
    return this.designService.uploadAsset(
      restaurantId,
      type as DesignAssetType,
      file,
      user,
    );
  }
}
