<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app';
import { useMemberStore } from '@/stores/member';

onLaunch(() => {
  useMemberStore().clearExpired();
});
</script>

<style></style>
